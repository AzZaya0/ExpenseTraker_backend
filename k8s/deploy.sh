#!/bin/bash
# Puts the Expense Tracker on the cluster that kubectl is connected to. Safe to run again.
set -e
cd "$(dirname "$0")"
NS=expense-tracker
kubectl get namespace $NS >/dev/null 2>&1 || kubectl create namespace $NS
# Create the app key and database password once, and never print them
if ! kubectl -n $NS get secret expense-tracker-secrets >/dev/null 2>&1; then
    kubectl -n $NS create secret generic expense-tracker-secrets \
        --from-literal=APP_KEY="base64:$(openssl rand -base64 32)" \
        --from-literal=DB_PASSWORD="$(openssl rand -hex 20)"
fi
kubectl -n $NS apply -f expense-tracker.yaml
# Fetch the newest images
kubectl -n $NS rollout restart deployment/expense-tracker-api deployment/expense-tracker-client
for d in mysql expense-tracker-api expense-tracker-client; do
    kubectl -n $NS rollout status deployment/$d --timeout=420s
done
for i in $(seq 1 30); do
    IP=$(kubectl -n $NS get service expense-tracker-client -o jsonpath='{.status.loadBalancer.ingress[0].ip}')
    [ -n "$IP" ] && break; echo "Waiting for the public address..."; sleep 10
done
kubectl -n $NS get pods,services
[ -n "$IP" ] && echo "Your app: http://$IP" || echo "No public address yet. Run: kubectl -n $NS get service"
