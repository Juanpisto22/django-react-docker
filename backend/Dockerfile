# Usamos la imagen oficial de Python
FROM python:3.10

# se intala netcan para que el puto ejecutable no se quede pensando
RUN apt-get update && apt-get install -y netcat-openbsd

# Establecemos el directorio de trabajo en /app
WORKDIR /app

# Copiamos solo requirements.txt primero
COPY requirements.txt .

# Instalamos dependencias
RUN pip install --upgrade pip && pip install -r requirements.txt

# Copiamos el resto del código del backend
COPY . .

# Copiamos el script de espera
COPY wait-for-it.sh /wait-for-it.sh
RUN chmod +x /wait-for-it.sh

# Exponemos el puerto de Django
EXPOSE 8000

# Comando que espera a que el contenedor 'db' (MySQL) esté listo antes de iniciar Django
CMD ["/wait-for-it.sh", "db", "--", "python", "manage.py", "runserver", "0.0.0.0:8000"]

