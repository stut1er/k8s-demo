# Управление приложением в Kubernetes

![Kubernetes](https://img.shields.io/badge/Kubernetes-326CE5?style=flat&logo=kubernetes&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?style=flat&logo=docker&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat&logo=nodedotjs&logoColor=white)

## О проекте

Проект демонстрирует развертывание и управление контейнеризированным приложением в Kubernetes. Реализован полный цикл: от создания Docker-образа до деплоя в кластер с демонстрацией ключевых возможностей K8s.

**Стек:** Node.js, Express, Docker, Kubernetes (Minikube), kubectl

---

## Архитектура проекта
<pre>
┌─────────────────────────────────────────────────────────────────────────────┐
│                            ВАШ ЛОКАЛЬНЫЙ КОМПЬЮТЕР                          │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌───────────────────────────────────────────────────────────────────────┐  │
│  │                         MINIKUBE (KUBERNETES)                         │  │
│  │                                                                       │  │
│  │  ┌─────────────────────────────────────────────────────────────────┐  │  │
│  │  │                    NAMESPACE: k8s-demo                          │  │  │
│  │  │                                                                 │  │  │
│  │  │  ┌───────────────────────────────────────────────────────────┐  │  │  │
│  │  │  │                       CONFIGMAP                           │  │  │  │
│  │  │  │         APP_VERSION=v1.0.0, NODE_ENV=production           │  │  │  │
│  │  │  └───────────────────────────────────────────────────────────┘  │  │  │
│  │  │                              │                                  │  │  │
│  │  │                              ▼                                  │  │  │
│  │  │  ┌───────────────────────────────────────────────────────────┐  │  │  │
│  │  │  │                       DEPLOYMENT                          │  │  │  │
│  │  │  │                                                           │  │  │  │
│  │  │  │   ┌─────────────┐  ┌─────────────┐  ┌─────────────┐       │  │  │  │
│  │  │  │   │   POD 1     │  │   POD 2     │  │   POD 3     │       │  │  │  │
│  │  │  │   │   :3000     │  │   :3000     │  │   :3000     │       │  │  │  │
│  │  │  │   └─────────────┘  └─────────────┘  └─────────────┘       │  │  │  │
│  │  │  └───────────────────────────────────────────────────────────┘  │  │  │
│  │  │                              │                                  │  │  │
│  │  │                              ▼                                  │  │  │
│  │  │  ┌───────────────────────────────────────────────────────────┐  │  │  │
│  │  │  │                  SERVICE (NodePort)                       │  │  │  │
│  │  │  │               http://192.168.49.2:30080                   │  │  │  │
│  │  │  └───────────────────────────────────────────────────────────┘  │  │  │
│  │  └─────────────────────────────────────────────────────────────────┘  │  │
│  └───────────────────────────────────────────────────────────────────────┘  │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
</pre>


---

## Тестовое приложение

Простой HTTP-сервер на Node.js + Express с эндпоинтами:

| Эндпоинт | Метод | Что возвращает |
|----------|-------|----------------|
| `/` | GET | Информация о поде (hostname, версия, timestamp) |
| `/health` | GET | Статус здоровья (liveness probe) |
| `/ready` | GET | Статус готовности (readiness probe) |
| `/info` | GET | Информация о поде и системе |

---

## Запуск тестового приложения в minikube 
```bash
# 1. Запустить Minikube
minikube start 

# 2. Загрузить образ в Minikube
minikube image load k8s-demo:v1.0

# 3. Применить манифесты
kubectl apply -f k8s/namespace.yaml
kubectl apply -f k8s/configmap.yaml
kubectl apply -f k8s/deployment.yaml
kubectl apply -f k8s/service.yaml

# 4. Проверить статус подов
kubectl get pods -n k8s-demo

# 5. Открыть доступ к приложению
minikube service k8s-demo-service -n k8s-demo
```

## Демонстанция основных возможностей kubernetes

### Масштабирование
```bash
kubectl scale deployment k8s-demo-app -n k8s-demo --replicas=10
deployment.apps/k8s-demo-app scaled

kubectl get pods -n k8s-demo
NAME                            READY   STATUS    RESTARTS   AGE
k8s-demo-app-64564f7748-ddkzh   1/1     Running   0          26s
k8s-demo-app-64564f7748-gfc8k   1/1     Running   0          26s
k8s-demo-app-64564f7748-h27hk   1/1     Running   0          48m
k8s-demo-app-64564f7748-hccv7   1/1     Running   0          26s
k8s-demo-app-64564f7748-msxsh   1/1     Running   0          26s
k8s-demo-app-64564f7748-pdtp9   1/1     Running   0          26s
k8s-demo-app-64564f7748-rbwhx   1/1     Running   0          48m
k8s-demo-app-64564f7748-s2vsl   1/1     Running   0          26s
k8s-demo-app-64564f7748-t6hkz   1/1     Running   0          26s
k8s-demo-app-64564f7748-vsb5v   1/1     Running   0          47m
```

### Rolling update
```bash
# собрать новую версию образа
docker build -t k8s-demo:v2.0 .
[+] Building 4.0s (11/11) FINISHED

# загрузить образ в minikube
minikube image load k8s-demo:v2.0

# запустить rolling update
kubectl set image deployment/k8s-demo-app -n k8s-demo app=k8s-demo:v2.0
deployment.apps/k8s-demo-app image updated

# проверить статус rolling update
kubectl rollout status deployment/k8s-demo-app -n k8s-demo
Waiting for deployment "k8s-demo-app" rollout to finish: 2 out of 3 new replicas have been updated...
Waiting for deployment "k8s-demo-app" rollout to finish: 2 out of 3 new replicas have been updated...
Waiting for deployment "k8s-demo-app" rollout to finish: 2 out of 3 new replicas have been updated...
Waiting for deployment "k8s-demo-app" rollout to finish: 1 old replicas are pending termination...
Waiting for deployment "k8s-demo-app" rollout to finish: 1 old replicas are pending termination...
deployment "k8s-demo-app" successfully rolled out

# проверить версию приложения
kubectl get deployment k8s-demo-app -n k8s-demo -o jsonpath="{.spec.template.spec.containers[0].image}"
k8s-demo:v2.0

# проверить состояние подов
kubectl get pods -n k8s-demo
NAME                            READY   STATUS        RESTARTS   AGE
k8s-demo-app-5dc4dc997b-6gffs   1/1     Running       0          43s
k8s-demo-app-5dc4dc997b-mj7k5   1/1     Running       0          28s
k8s-demo-app-5dc4dc997b-w8zdm   1/1     Running       0          35s
k8s-demo-app-8496cc98ff-29hx2   1/1     Terminating   0          19m
k8s-demo-app-8496cc98ff-qd6cq   1/1     Terminating   0          19m
```

### Rollback
```bash
# проверить версию приложения
kubectl get deployment k8s-demo-app -n k8s-demo -o jsonpath="{.spec.template.spec.containers[0].image}"
k8s-demo:v2.0

# откатить к предыдущей версии
kubectl rollout undo deployment/k8s-demo-app -n k8s-demo
deployment.apps/k8s-demo-app rolled back

# проверить статус rollback
kubectl rollout status deployment/k8s-demo-app -n k8s-demo
Waiting for deployment "k8s-demo-app" rollout to finish: 1 out of 3 new replicas have been updated...
Waiting for deployment "k8s-demo-app" rollout to finish: 1 out of 3 new replicas have been updated...
Waiting for deployment "k8s-demo-app" rollout to finish: 1 out of 3 new replicas have been updated...
Waiting for deployment "k8s-demo-app" rollout to finish: 2 out of 3 new replicas have been updated...
Waiting for deployment "k8s-demo-app" rollout to finish: 2 out of 3 new replicas have been updated...
Waiting for deployment "k8s-demo-app" rollout to finish: 2 out of 3 new replicas have been updated...
Waiting for deployment "k8s-demo-app" rollout to finish: 1 old replicas are pending termination...
Waiting for deployment "k8s-demo-app" rollout to finish: 1 old replicas are pending termination...
deployment "k8s-demo-app" successfully rolled out

# проверить версию приложения
kubectl get deployment k8s-demo-app -n k8s-demo -o jsonpath="{.spec.template.spec.containers[0].image}"
k8s-demo:v1.0
```

### Self-healing
```bash
# проверить состояние подов
kubectl get pods -n k8s-demo
NAME                            READY   STATUS    RESTARTS   AGE
k8s-demo-app-8496cc98ff-b2kvd   1/1     Running   0          2m23s
k8s-demo-app-8496cc98ff-bdllb   1/1     Running   0          2m39s
k8s-demo-app-8496cc98ff-nbnzl   1/1     Running   0          2m31s

# удалить первый под
kubectl delete pod k8s-demo-app-8496cc98ff-b2kvd -n k8s-demo  
pod "k8s-demo-app-8496cc98ff-b2kvd" deleted from k8s-demo namespace

# провеить состояние подов (видно что под восстановился, по времени жизни)
kubectl get pods -n k8s-demo                                  
NAME                            READY   STATUS    RESTARTS   AGE
k8s-demo-app-8496cc98ff-bdllb   1/1     Running   0          4m34s
k8s-demo-app-8496cc98ff-nbnzl   1/1     Running   0          4m26s
k8s-demo-app-8496cc98ff-q8j74   1/1     Running   0          38s
```

### HPA (Horizontal Pod Autoscaler)
```bash
minikube addons enable metrics-server

# установка hpa
kubectl autoscale deployment k8s-demo-app -n k8s-demo --cpu=50% --min=3 --max=10
horizontalpodautoscaler.autoscaling/k8s-demo-app autoscaled

# проверка что hpa установился
kubectl get hpa -n k8s-demo
NAME           REFERENCE                 TARGETS       MINPODS   MAXPODS   REPLICAS   AGE
k8s-demo-app   Deployment/k8s-demo-app   cpu: 1%/50%   3         10        3          18s

# цикл для создания нагрузки
while (1) { 
    curl.exe -s "http://127.0.0.1:60489/load?duration=500" > $null 
    Start-Sleep -Milliseconds 30
}

# отслеживание статистики
kubectl get hpa -n k8s-demo -w
k8s-demo-app   Deployment/k8s-demo-app   cpu: 44%/50%   3         10        3          11m
k8s-demo-app   Deployment/k8s-demo-app   cpu: 67%/50%   3         10        3          12m
k8s-demo-app   Deployment/k8s-demo-app   cpu: 67%/50%   3         10        5          13m
k8s-demo-app   Deployment/k8s-demo-app   cpu: 48%/50%   3         10        5          13m

# удаление hpa
kubectl delete hpa k8s-demo-app -n k8s-demo
horizontalpodautoscaler.autoscaling "k8s-demo-app" deleted from k8s-demo namespace
```