package main

import (
    "encoding/json"
    "net/http"
)

type Product struct {
    ID    int    `json:"id"`
    Title string `json:"title"`
    Price int    `json:"price"`
}

func main() {
    http.HandleFunc("/api/products", func(w http.ResponseWriter, r *http.Request) {
        w.Header().Set("Access-Control-Allow-Origin", "*") // Важно для запросов с фронтенда
        w.Header().Set("Content-Type", "application/json")
        
        products := []Product{
            {1, "Монстера", 1500},
            {2, "Фикус", 1200},
        }
        json.NewEncoder(w).Encode(products)
    })

    http.ListenAndServe(":8080", nil)
}
import (
    "fmt"
    "io"
)

// ... внутри main() ...
http.HandleFunc("/api/order", func(w http.ResponseWriter, r *http.Request) {
    if r.Method != http.MethodPost {
        http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
        return
    }
    
    body, _ := io.ReadAll(r.Body)
    fmt.Println("Получен заказ:", string(body))
    
    w.Header().Set("Access-Control-Allow-Origin", "*")
    w.WriteHeader(http.StatusOK)
    w.Write([]byte(`{"status":"ok","message":"Заказ принят"}`))
})