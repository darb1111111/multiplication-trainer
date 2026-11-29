from pathlib import Path

from fastapi import FastAPI, Depends
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from random import randint
from db import Equalition, SessionLocal, engine, Base
from sqlalchemy.ext.asyncio import AsyncSession
from schemas import EqualitionResponse, AnswerRequest
from service import delete_old_records


app = FastAPI()
BASE_DIR = Path(__file__).resolve().parent
FRONTEND_DIR = BASE_DIR / "frontend"

app.mount("/static", StaticFiles(directory=FRONTEND_DIR), name="static")

# num1 = randint(2, 9)
# num2 = randint(2, 9)

@app.on_event("startup")
async def on_startup():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)



async def get_db():
    async with SessionLocal() as session:
        yield session


@app.get("/")
async def frontend():
    return FileResponse(FRONTEND_DIR / "index.html")


@app.post("/generate_question")
async def generate_question(db: AsyncSession = Depends(get_db)):

    await delete_old_records(db)  # Call the function to delete old records

    num1 = randint(2, 9)
    num2 = randint(2, 9)
    result = num1 * num2

    new_question = Equalition(num1=num1, num2=num2, result=result)

    db.add(new_question)
    await db.commit()
    await db.refresh(new_question)
    

    return {
        "question_id": new_question.id,
        "num1": new_question.num1,
        "num2": new_question.num2
    }

@app.post("/submit_answer")
async def submit_answer(answer_request: AnswerRequest, db: AsyncSession = Depends(get_db)):
    question = await db.get(Equalition, answer_request.question_id)

    if not question:
        return {"error": "Question not found."}

    is_correct = question.result == answer_request.answer

    return {
        "question_id": question.id,
        "num1": question.num1,
        "num2": question.num2,
        "correct_answer": question.result,
        "user_answer": answer_request.answer,
        "is_correct": is_correct
    }