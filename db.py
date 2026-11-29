from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker
from sqlalchemy.orm import declarative_base
from sqlalchemy import Column, Integer, DateTime
from datetime import datetime, timedelta

Base = declarative_base()

DB_URL = "sqlite+aiosqlite:///./equalition.db"
engine = create_async_engine(DB_URL, echo=False)
SessionLocal = async_sessionmaker(engine, expire_on_commit=False)

class Equalition(Base):
    __tablename__ = "Equalitions"

    id = Column(Integer, primary_key=True, index=True)
    num1 = Column(Integer, nullable=False)
    num2 = Column(Integer, nullable=False)
    result = Column(Integer, nullable=False)
    created_at = Column(DateTime, nullable=False, default=datetime.utcnow)  # You can use a timestamp or datetime here if needed