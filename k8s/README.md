# Despliegue en Docker y Kubernetes — Huevos GyJ

## 1. Ejecución con Docker Compose

1. Crea un archivo `.env` en la raíz del proyecto (usando `.env.example` como base) y define tus credenciales:
   - `DB_PASSWORD`
   - `MYSQL_ROOT_PASSWORD`
   - `JWT_SECRET` (mínimo 16 caracteres)
   - `ADMIN_PASSCODE` (opcional; si se deja vacío, se configura en el primer arranque desde la web)

2. Construye y levanta los contenedores (Aplicación NestJS + React + MySQL `huevosgj`):
   ```bash
   docker compose up -d --build
   ```

3. Verifica los servicios:
   - Aplicación web: `http://localhost:3000`
   - Documentación Swagger API: `http://localhost:3000/api/docs`

---

## 2. Despliegue en Kubernetes

1. Construye la imagen Docker (si usas Minikube, ejecuta antes `eval $(minikube docker-env)`):
   ```bash
   docker build -t huevosgj-app:latest .
   ```

2. Edita `k8s/secret.yaml` reemplazando los valores de ejemplo (`REPLACE_WITH_...`) por tus claves reales.

3. Aplica los manifiestos en orden:
   ```bash
   kubectl apply -f k8s/namespace.yaml
   kubectl apply -f k8s/configmap.yaml
   kubectl apply -f k8s/secret.yaml
   kubectl apply -f k8s/mysql-pvc-deployment.yaml
   kubectl apply -f k8s/app-deployment.yaml
   kubectl apply -f k8s/ingress.yaml
   kubectl apply -f k8s/hpa.yaml
   ```

4. Verifica el estado de los pods y servicios:
   ```bash
   kubectl get all -n huevos-gyj
   ```

5. Para pruebas locales rápidas con port-forward:
   ```bash
   kubectl port-forward -n huevos-gyj svc/huevosgj-service 3000:80
   ```
