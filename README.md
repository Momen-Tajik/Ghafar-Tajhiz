# 🛒 Ghafar Tajhiz

### A Multi-Layer E-Commerce Platform for Commercial Kitchen Equipment

<div align="center">

![C#](https://img.shields.io/badge/C%23-239120?style=for-the-badge&logo=csharp&logoColor=white)
![.NET 8](https://img.shields.io/badge/.NET%208-512BD4?style=for-the-badge&logo=dotnet&logoColor=white)
![ASP.NET Core MVC](https://img.shields.io/badge/ASP.NET%20Core%20MVC-512BD4?style=for-the-badge&logo=dotnet&logoColor=white)
![EF Core](https://img.shields.io/badge/Entity%20Framework%20Core-68217A?style=for-the-badge)
![SQL Server](https://img.shields.io/badge/SQL%20Server-CC2927?style=for-the-badge&logo=microsoftsqlserver&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)

**Ghafar Tajhiz** is a web-based e-commerce platform designed for purchasing commercial kitchen, restaurant, and fast-food equipment.

The solution consists of two separate ASP.NET Core MVC applications: a customer-facing online store and an administrative dashboard, sharing common Business Logic and Data Access layers.

</div>

---

## 📑 Table of Contents

- [Applications](#-applications)
- [Key Features](#-key-features)
- [Architecture](#-architecture)
- [Solution Structure](#-solution-structure)
- [Database Design](#-database-design)
- [Technology Stack](#-technology-stack)
- [Getting Started](#-getting-started)
- [Screenshots](#-screenshots)

---

## 🖥 Applications

### 🛍 Customer Store

A storefront that allows customers to browse products, manage their accounts, and place orders.

- User registration and authentication.
- Category-based product browsing.
- Product search and sorting by price, date, and popularity.
- Product details and customer comments.
- Wishlist and favorites management.
- Shopping cart with quantity updates and item removal.
- Customer profile and order history.
- Account settings and saved delivery address.
- Checkout with delivery address and contact information.
- Bank transfer payment with receipt submission.

### ⚙️ Admin Dashboard

An administrative panel for managing store operations.

- **Product Management:** Create, edit, and delete products.
- **Category Management:** Create, edit, and delete categories.
- **Order Management:** View and manage customer orders.
- **Order Status Management:** Update order statuses throughout the order process.
- **Payment Verification:** Review and verify submitted payment receipts.
- **User Management:** Manage registered customer accounts.

---

## ✨ Key Features

### Order and Payment Workflow

The platform uses a manual bank transfer payment process:

1. Customers place orders through the shopping cart.
2. Customers provide delivery information.
3. Payment is completed through bank transfer.
4. Customers upload payment receipts and submit transaction details.
5. Administrators review and verify submitted payments.
6. Orders are approved, rejected, or moved through subsequent processing statuses.

### Backend and Architecture

- Multi-layer architecture.
- Repository and Service patterns.
- Dependency Injection.
- Entity Framework Core with Code First.
- ASP.NET Identity and role-based authorization.
- DTOs for data transfer.
- Asynchronous programming (Async/Await).
- LINQ queries and data validation.

### Frontend

- Responsive user interfaces.
- Razor Views and Partial Views.
- HTML5 and CSS3.
- JavaScript and AJAX.

---

## 🏗 Architecture

The solution follows a layered architecture to separate presentation, business logic, and data access responsibilities.

Both web applications share the same Business Logic and Data Access layers.

```mermaid
graph TD
    Store["Customer Store<br/>ASP.NET Core MVC"]
    Admin["Admin Dashboard<br/>ASP.NET Core MVC"]

    Store --> Business["Business Logic Layer<br/>Services"]
    Admin --> Business

    Business --> Data["Data Access Layer<br/>Repositories & EF Core"]
    Data --> DB[("SQL Server")]
```

### Architectural Layers

| Layer | Responsibility |
|---|---|
| Presentation | MVC Controllers, Razor Views, and UI |
| Business Logic | Application services and business rules |
| Data Access | Entity models, repositories, DbContext, and migrations |

---

## 📁 Solution Structure

```text
Ghafar-Tajhiz/
│
├── BusinessLogic/
│   ├── BasketServices/
│   ├── BasketItemServices/
│   ├── CategoryServices/
│   ├── CommentServices/
│   ├── ProductServices/
│   ├── ProfileServices/
│   └── FileUpload/
│
├── DataAccess/
│   ├── Data/
│   ├── Models/
│   ├── Repositories/
│   ├── Enums/
│   └── Migrations/
│
├── Ghafar-Tajhiz/
│   ├── Controllers/
│   ├── Views/
│   └── wwwroot/
│
└── Ghafar-Tajhiz-Admin/
    ├── Controllers/
    ├── Views/
    └── wwwroot/
```

---

## 🗄 Database Design

The application uses **Microsoft SQL Server** with **Entity Framework Core Code First**.

Main entities include:

- Users and Roles (ASP.NET Identity).
- Categories and Products.
- Product Comments.
- Baskets and Basket Items.
- Orders and payment-related information.

### Database Practices

- Entity relationships and foreign keys.
- DataAnnotations validation.
- Unique indexes and constraints.
- Explicit delete behaviors.
- Database schema management through EF Core Migrations.

---

## 🛠 Technology Stack

| Category | Technologies |
|---|---|
| Programming Language | C# |
| Framework | ASP.NET Core MVC (.NET 8) |
| ORM | Entity Framework Core |
| Database | Microsoft SQL Server |
| Authentication | ASP.NET Identity |
| Frontend | Razor Views, HTML5, CSS3, JavaScript |
| Communication | AJAX |
| Development Tools | Visual Studio 2022, Git, GitHub |

---

## 🚀 Getting Started

### Prerequisites

- .NET 8 SDK
- Microsoft SQL Server
- Visual Studio 2022

### Installation

1. Clone the repository:

   ```bash
   git clone https://github.com/Momen-Tajik/Ghafar-Tajhiz.git
   ```

2. Open the solution in Visual Studio.
3. Configure the SQL Server connection string in the appropriate application configuration files.
4. Restore NuGet packages and build the solution.
5. Apply the Entity Framework Core migrations using the configured Data Access and startup projects.
6. Set either the Customer Store or Admin Dashboard as the startup project.
7. Run the application.

> **Note:** Configure all required database settings before running the applications. Do not commit database credentials or other sensitive information to source control.

---

## 📸 Screenshots

### Customer Store

**Home Page**

<img width="1920" height="972" alt="1" src="https://github.com/user-attachments/assets/bce2138a-e7df-41f8-ad3e-0a0663c6db3c" />

**Product List**

<img width="1919" height="969" alt="2" src="https://github.com/user-attachments/assets/5a26dfa2-fd11-4f52-860b-79656fe5e0bf" />

**Menu and Features**

<img width="1920" height="975" alt="3" src="https://github.com/user-attachments/assets/325584bf-f71c-4c81-8581-4ec484d4ec52" />

**Bascket**

---<img width="1920" height="973" alt="4" src="https://github.com/user-attachments/assets/f037c5c7-e44f-4295-82e4-27f945bb0d06" />

### Admin Dashboard

**Dashboard**

<img width="1920" height="972" alt="5" src="https://github.com/user-attachments/assets/b94d6d74-b8c2-4249-ae81-4ac0c08bf4c1" />

**Product Management**

<img width="1920" height="971" alt="6" src="https://github.com/user-attachments/assets/ecb928f9-5849-4964-a291-bc4c20585d5b" />

**Order Management**

<img width="1920" height="975" alt="7" src="https://github.com/user-attachments/assets/d09c2f9c-884c-45cf-97c3-de082dc12363" />

---

<div align="center">

**Made with ❤️**

</div>
