.PHONY: install build test dev api docker-up docker-down

install:
	npm ci --prefix backend
	npm ci --prefix frontend

build:
	npm run build --prefix frontend

test:
	npm test --prefix backend
	npm test --prefix frontend

dev:
	npm --prefix frontend start

api:
	npm --prefix backend start

docker-up:
	docker compose up --build

docker-down:
	docker compose down
