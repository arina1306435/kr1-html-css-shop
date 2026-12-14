package main

import (
	"encoding/json"
	"fmt"
	"io"
	"log"
	"math/rand"
	"net/http"
	"time"
)

type Product struct {
	ID    int    `json:"id"`
	Title string `json:"title"`
	Price int    `json:"price"`
	Image string `json:"image"`
	Desc  string `json:"desc"`
}

var catalog = []Product{
	{1, "Монстера", 1500, "/images/monstera.webp", "Крупное тропическое растение."},
	{2, "Фикус Бенджамина", 1200, "/images/ficus-benjamina.webp", "Неприхотливое дерево для дома."},
	{3, "Пальма Арека", 2500, "/images/areca.webp", "Создает тропический уголок."},
	{4, "Суккулент", 400, "/images/succulent.jpg", "Маленький, не требует полива."},
	{5, "Кактус", 300, "/images/cactus.webp", "Колючий, но очень милый."},
	{6, "Сансевиерия", 900, "/images/sansevieria.jpg", "Щучий хвост. Очищает воздух."},
	{7, "Фикус Лирата", 3500, "/images/ficus-lyrata.jpg", "Эффектное дерево с крупными листьями."},
	{8, "Юкка слоновая", 4200, "/images/yucca.jpg", "Стильное растение для офиса."},
	{9, "Драцена", 1800, "/images/dracaena.jpg", "Дерево счастья. Неприхотлива."},
}

var tips = []string{
	"Поливайте растения утром, чтобы к вечеру листья успели высохнуть.",
	"Протирайте листья влажной тканью — это улучшает фотосинтез.",
	"Не ставьте растения рядом с радиаторами отопления.",
}

func sendJSON(w http.ResponseWriter, status int, data interface{}) {
	w.Header().Set("Content-Type", "application/json")
	w.Header().Set("Access-Control-Allow-Origin", "*")
	w.Header().Set("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
	w.Header().Set("Access-Control-Allow-Headers", "Content-Type")
	w.WriteHeader(status)
	json.NewEncoder(w).Encode(data)
}

func productsHandler(w http.ResponseWriter, r *http.Request) {
	// Обработка Preflight-запроса от браузера (CORS)
	if r.Method == http.MethodOptions {
		sendJSON(w, http.StatusOK, map[string]string{"status": "ok"})
		return
	}

	if r.Method == http.MethodGet {
		sendJSON(w, http.StatusOK, catalog)
		return
	}

	if r.Method == http.MethodPost {
		var newProduct Product
		body, _ := io.ReadAll(r.Body)
		err := json.Unmarshal(body, &newProduct)
		if err != nil {
			sendJSON(w, http.StatusBadRequest, map[string]string{"error": "Неверный формат JSON"})
			return
		}

		newProduct.ID = len(catalog) + 1
		if newProduct.Image == "" {
			newProduct.Image = "images/plant-1.webp"
		}

		catalog = append(catalog, newProduct)
		fmt.Println("Добавлен новый товар:", newProduct.Title)

		sendJSON(w, http.StatusCreated, newProduct)
		return
	}

	sendJSON(w, http.StatusMethodNotAllowed, map[string]string{"error": "Метод не поддерживается"})
}

func getRandomTip(w http.ResponseWriter, r *http.Request) {
	if r.Method == http.MethodOptions {
		sendJSON(w, http.StatusOK, map[string]string{"status": "ok"})
		return
	}
	rand.Seed(time.Now().UnixNano())
	tip := tips[rand.Intn(len(tips))]
	sendJSON(w, http.StatusOK, map[string]string{"tip": tip})
}

// Обработчик для оформления заказа
func orderHandler(w http.ResponseWriter, r *http.Request) {
	// Разрешаем CORS
	w.Header().Set("Access-Control-Allow-Origin", "*")
	w.Header().Set("Access-Control-Allow-Methods", "POST, OPTIONS")
	w.Header().Set("Access-Control-Allow-Headers", "Content-Type")

	// Обработка Preflight-запроса
	if r.Method == http.MethodOptions {
		w.WriteHeader(http.StatusOK)
		return
	}

	if r.Method != http.MethodPost {
		sendJSON(w, http.StatusMethodNotAllowed, map[string]string{"error": "Метод не поддерживается"})
		return
	}

	body, err := io.ReadAll(r.Body)
	if err != nil {
		sendJSON(w, http.StatusBadRequest, map[string]string{"error": "Ошибка чтения тела запроса"})
		return
	}

	fmt.Println("Получен новый заказ от клиента:", string(body))

	sendJSON(w, http.StatusOK, map[string]string{
		"status":  "ok",
		"message": "Заказ успешно принят сервером",
	})
}
func main() {
	http.HandleFunc("/api/products", productsHandler)
	http.HandleFunc("/api/tip", getRandomTip)
	http.HandleFunc("/api/order", orderHandler)

	port := ":8080"
	fmt.Printf("Сервер запущен на порту %s\n", port)
	log.Fatal(http.ListenAndServe(port, nil))
}
