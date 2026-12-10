FROM python:3.13-slim

WORKDIR /app

COPY sistema-propostas/api/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY sistema-propostas/api/app.py .
COPY classificar.py .

EXPOSE 3000

CMD ["uvicorn", "app:app", "--host", "0.0.0.0", "--port", "3000"]
