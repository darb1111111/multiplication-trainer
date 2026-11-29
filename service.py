from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import delete
from datetime import datetime, timedelta
from db import Equalition
# from fastapi import Depends

async def delete_old_records(db: AsyncSession):
    cutoff_time = datetime.utcnow() - timedelta(hours=1)
    query = delete(Equalition).where(Equalition.created_at < cutoff_time)
    await db.execute(query)
    await db.commit()
