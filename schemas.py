from pydantic import BaseModel, Field

class EqualitionResponse(BaseModel):
    question_id: int = Field(..., description="The unique identifier for the arithmetic question.")
    num1: int = Field(..., description="The first number in the multiplication.")
    num2: int = Field(..., description="The second number in the multiplication.")

class AnswerRequest(BaseModel):
    answer: int = Field(..., description="The user's answer to the arithmetic question.")
    question_id: int = Field(..., description="The unique identifier for the arithmetic question being answered.")

