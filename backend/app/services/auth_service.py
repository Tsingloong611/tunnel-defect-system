import os
from typing import Optional, Dict, Any
from datetime import datetime, timedelta

from fastapi import HTTPException, status
from jose import jwt, JWTError
from backend.app.utils.security import SECRET_KEY
from backend.app.utils.security import verify_password, get_password_hash, create_access_token
from backend.app.models.user import User
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select


class AuthService:
    async def authenticate_user(self, session: AsyncSession, username: str, password: str):
        """验证用户并返回用户对象"""
        user = await self.get_user_by_username(session, username)
        if not user:
            return False
        if not verify_password(password, user.password_hash):
            return False
        return user

    async def get_user_by_username(self, session: AsyncSession, username: str) -> Optional[User]:
        """通过用户名查询用户"""
        result = await session.execute(select(User).where(User.username == username))
        return result.scalars().first()

    async def get_user_by_email(self, session: AsyncSession, email: str) -> Optional[User]:
        """通过邮箱查询用户"""
        result = await session.execute(select(User).where(User.email == email))
        return result.scalars().first()

    async def create_user(self, session: AsyncSession, username: str, email: str, password: str,
                          full_name: Optional[str] = None):
        """创建新用户"""
        hashed_password = get_password_hash(password)
        user = User(
            username=username,
            email=email,
            password_hash=hashed_password,
            full_name=full_name
        )
        session.add(user)
        await session.commit()
        await session.refresh(user)
        return user

    async def update_last_login(self, session: AsyncSession, user_id: int):
        """更新用户最后登录时间"""
        user = await session.get(User, user_id)
        if user:
            user.last_login = datetime.utcnow()
            await session.commit()

    def create_user_token(self, user_id: int, username: str):
        """为用户创建访问令牌"""
        access_token_expires = timedelta(minutes=30)
        access_token = create_access_token(
            data={"sub": username, "id": user_id},
            expires_delta=access_token_expires
        )
        return access_token

    async def get_current_user(self, session: AsyncSession, token: str):
        credentials_exception = HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Could not validate credentials",
            headers={"WWW-Authenticate": "Bearer"},
        )

        try:
            payload = jwt.decode(token, SECRET_KEY, algorithms=["HS256"])
            username: str = payload.get("sub")
            if username is None:
                raise credentials_exception
        except JWTError:
            raise credentials_exception

        user = await self.get_user_by_username(session, username)
        if user is None:
            raise credentials_exception

        return user

    async def update_user_profile(self, session: AsyncSession, user_id: int, update_data: Dict[str, Any]):
        """更新用户资料"""
        user = await session.get(User, user_id)
        if not user:
            raise HTTPException(status_code=404, detail="User not found")

        # 只允许更新特定字段
        allowed_fields = ["full_name", "settings"]
        for field in allowed_fields:
            if field in update_data and update_data[field] is not None:
                setattr(user, field, update_data[field])

        await session.commit()
        await session.refresh(user)
        return user

    async def change_user_password(self, session: AsyncSession, user_id: int, old_password: str, new_password: str):
        """修改用户密码"""
        user = await session.get(User, user_id)
        if not user:
            raise HTTPException(status_code=404, detail="User not found")

        # 验证旧密码
        if not verify_password(old_password, user.password_hash):
            raise HTTPException(status_code=401, detail="Incorrect password")

        # 设置新密码
        user.password_hash = get_password_hash(new_password)
        await session.commit()
        return True



# Create an instance that can be imported by other modules
auth_service = AuthService()