from sqlalchemy import text
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine
from sqlalchemy.orm import sessionmaker

# Use environment variables in production
DATABASE_URL = "postgresql+asyncpg://postgres:20040611(abcd)@101.132.89.101/tunnel_defect_db"

engine = create_async_engine(DATABASE_URL, echo=True)
async_session = sessionmaker(
    engine, class_=AsyncSession, expire_on_commit=False
)
Base = declarative_base()

async def init_db():
    async with engine.begin() as conn:
        #await conn.run_sync(Base.metadata.create_all)
        await conn.execute(text("""
            ALTER TABLE users 
            ADD COLUMN IF NOT EXISTS avatar_path TEXT;
        """))
        pass

async def get_db_session():
    async with async_session() as session:
        yield session