FROM golang:1.23-alpine AS golangbuild
WORKDIR /goapp
COPY . .
RUN go build -o target
FROM alpine:3.21
WORKDIR /goapplication
COPY --from=golangbuild /goapp/target .
CMD ["./target"]