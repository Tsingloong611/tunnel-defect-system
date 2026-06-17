import os
import shutil
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File
from fastapi.responses import FileResponse
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.ext.asyncio import AsyncSession
from pydantic import BaseModel, EmailStr

from backend.app.models.user import User
from backend.app.utils.db import get_db_session
from backend.app.services.auth_service import auth_service
from backend.app.utils.security import oauth2_scheme

router = APIRouter()

# 设置头像存储路径
AVATAR_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../avatars"))

# 确保目录存在
os.makedirs(AVATAR_DIR, exist_ok=True)


class UserCreate(BaseModel):
    username: str
    email: EmailStr
    password: str
    full_name: str = None


class UserLogin(BaseModel):
    username: str
    password: str


class Token(BaseModel):
    access_token: str
    token_type: str


class UserResponse(BaseModel):
    id: int
    username: str
    email: str
    full_name: Optional[str] = None
    avatar_url: Optional[str] = None

    class Config:
        orm_mode = True


class UserProfileUpdate(BaseModel):
    full_name: Optional[str] = None


class PasswordChange(BaseModel):
    old_password: str
    new_password: str


@router.post("/register", response_model=dict)
async def register(user_data: UserCreate, session: AsyncSession = Depends(get_db_session)):
    # 检查用户名或邮箱是否已存在
    db_user_username = await auth_service.get_user_by_username(session, user_data.username)
    if db_user_username:
        raise HTTPException(status_code=400, detail="Username already registered")

    db_user_email = await auth_service.get_user_by_email(session, user_data.email)
    if db_user_email:
        raise HTTPException(status_code=400, detail="Email already registered")

    # 创建新用户
    user = await auth_service.create_user(
        session=session,
        username=user_data.username,
        email=user_data.email,
        password=user_data.password,
        full_name=user_data.full_name
    )
    print(f"{user.id}: {user.username} registered")

    return {"message": "User registered successfully", "user_id": user.id}


@router.post("/login", response_model=Token)
async def login(form_data: OAuth2PasswordRequestForm = Depends(), session: AsyncSession = Depends(get_db_session)):
    user = await auth_service.authenticate_user(session, form_data.username, form_data.password)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )

    # 更新最后登录时间
    await auth_service.update_last_login(session, user.id)

    # 创建访问令牌
    access_token = auth_service.create_user_token(user.id, user.username)

    return {"access_token": access_token, "token_type": "bearer"}


@router.get("/me", response_model=UserResponse)
async def get_user_profile(token: str = Depends(oauth2_scheme), session: AsyncSession = Depends(get_db_session)):
    user = await auth_service.get_current_user(session, token)
    if not user:
        raise HTTPException(status_code=401, detail="Invalid authentication credentials")

    # 检查用户是否有头像
    avatar_url = None
    if user.id:
        avatar_path = os.path.join(AVATAR_DIR, f"user_{user.id}.jpg")
        if os.path.exists(avatar_path):
            avatar_url = f"/api/avatars/user_{user.id}.jpg"

    # 创建响应对象并设置头像URL
    response = UserResponse(
        id=user.id,
        username=user.username,
        email=user.email,
        full_name=user.full_name,
        avatar_url=avatar_url
    )

    return response


@router.put("/me", response_model=UserResponse)
async def update_user_profile(
        profile_data: UserProfileUpdate,
        token: str = Depends(oauth2_scheme),
        session: AsyncSession = Depends(get_db_session)
):
    user = await auth_service.get_current_user(session, token)
    if not user:
        raise HTTPException(status_code=401, detail="Invalid authentication credentials")

    updated_user = await auth_service.update_user_profile(
        session=session,
        user_id=user.id,
        update_data=profile_data.dict(exclude_unset=True)
    )

    # 检查用户是否有头像
    avatar_url = None
    if updated_user.id:
        avatar_path = os.path.join(AVATAR_DIR, f"user_{updated_user.id}.jpg")
        if os.path.exists(avatar_path):
            avatar_url = f"/api/users/{updated_user.id}/avatar"

    # 创建响应对象并设置头像URL
    response = UserResponse(
        id=updated_user.id,
        username=updated_user.username,
        email=updated_user.email,
        full_name=updated_user.full_name,
        avatar_url=avatar_url
    )

    return response


@router.post("/change-password", response_model=dict)
async def change_password(
        password_data: PasswordChange,
        token: str = Depends(oauth2_scheme),
        session: AsyncSession = Depends(get_db_session)
):
    user = await auth_service.get_current_user(session, token)
    if not user:
        raise HTTPException(status_code=401, detail="Invalid authentication credentials")

    success = await auth_service.change_user_password(
        session=session,
        user_id=user.id,
        old_password=password_data.old_password,
        new_password=password_data.new_password
    )

    if success:
        return {"message": "Password changed successfully"}
    else:
        raise HTTPException(status_code=400, detail="Failed to change password")


@router.post("/me/avatar", response_model=dict)
async def upload_avatar(
        file: UploadFile = File(...),
        token: str = Depends(oauth2_scheme),
        session: AsyncSession = Depends(get_db_session)
):
    user = await auth_service.get_current_user(session, token)
    if not user:
        raise HTTPException(status_code=401, detail="Invalid authentication credentials")

    # 验证文件类型
    if not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="Only image files are allowed")

    # 保存头像文件
    avatar_path = os.path.join(AVATAR_DIR, f"user_{user.id}.jpg")

    try:
        with open(avatar_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to save avatar: {str(e)}")
    finally:
        await file.close()

    return {"message": "Avatar uploaded successfully", "avatar_url": f"/api/users/{user.id}/avatar"}


# 新增：获取头像API
@router.get("/users/{user_id}/avatar")
async def get_avatar(
        user_id: int,
        session: AsyncSession = Depends(get_db_session)
):
    # 检查用户是否存在
    user = await session.get(User, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    # 检查头像是否存在
    avatar_path = os.path.join(AVATAR_DIR, f"user_{user_id}.jpg")
    if not os.path.exists(avatar_path):
        # 返回默认头像
        default_avatar = os.path.join("static", "default_avatar.jpg")
        if os.path.exists(default_avatar):
            return FileResponse(default_avatar)
        raise HTTPException(status_code=404, detail="Avatar not found")

    return FileResponse(avatar_path)