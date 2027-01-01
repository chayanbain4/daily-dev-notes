# FastAPI Dependency Injection

`Depends()` lets routes declare shared logic (auth, DB session, pagination)
once and reuse it. FastAPI resolves dependencies before the handler runs,
caches them per-request, and shows them in OpenAPI docs.

```python
from fastapi import FastAPI, Depends, HTTPException, Header

app = FastAPI()

def get_db():
    db = SessionLocal()
    try:
        yield db          # setup before yield, cleanup after
    finally:
        db.close()

def current_user(authorization: str = Header(...)):
    user = verify_token(authorization)
    if not user:
        raise HTTPException(401, "Invalid token")
    return user

@app.get("/me")
def me(user=Depends(current_user), db=Depends(get_db)):
    return {"id": user.id}
```

Key points:
- Dependencies can depend on other dependencies (nested tree).
- `yield` dependencies = context managers; cleanup always runs.
- Override in tests: `app.dependency_overrides[get_db] = fake_db`.
- Router-level: `APIRouter(dependencies=[Depends(current_user)])` protects all routes.
