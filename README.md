# Expense Management

A responsive full-stack web application designed to help users manage their monthly income, expenses, savings, and financial goals.

## Live Demo

https://yegnsree.pythonanywhere.com

## Features

- User registration and login
- Personal profile management
- Monthly income and savings targets
- Add, edit and delete expenses
- Category-based expense tracking
- Savings progress monitoring
- Monthly financial history
- Expense analytics and visualization
- Password change and logout
- Responsive desktop and mobile interface

## Tech Stack

### Frontend
- React
- TypeScript
- CSS
- Vite
- React Router
- Lucide React

### Backend
- Python
- Flask
- Flask-CORS
- REST APIs

### Database
- SQLite

### Authentication
- Password hashing
- Flask session-based authentication
- Protected routes

### Deployment
- PythonAnywhere
- Git and GitHub

## Architecture

React Frontend → REST API → Flask Backend → SQLite Database

## Project Structure

    Expense-management/
    ├── frontend/
    │   ├── src/
    │   └── package.json
    ├── backend/
    │   ├── app.py
    │   ├── database.py
    │   ├── requirements.txt
    │   └── wsgi.py
    └── README.md

## Run Locally

### Frontend

    cd frontend
    npm install
    npm run dev

### Backend

    cd backend
    python -m venv venv

Activate the virtual environment, then run:

    pip install -r requirements.txt
    python app.py

Frontend: http://localhost:5173

Backend: http://localhost:5000

## Developer

Y. Sree Thejonidhi

## Project Status

Deployed and available online.