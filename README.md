<div align="center">

# 🛒 Ghafar Tajhiz

### A Multi-Layer E-Commerce Platform for Commercial Kitchen Equipment

![C#](https://img.shields.io/badge/C%23-239120?style=for-the-badge&logo=csharp&logoColor=white)
![.NET 8](https://img.shields.io/badge/.NET%208-512BD4?style=for-the-badge&logo=dotnet&logoColor=white)
![ASP.NET Core MVC](https://img.shields.io/badge/ASP.NET%20Core%20MVC-512BD4?style=for-the-badge&logo=dotnet&logoColor=white)
![Entity Framework Core](https://img.shields.io/badge/Entity%20Framework%20Core-68217A?style=for-the-badge)
![SQL Server](https://img.shields.io/badge/SQL%20Server-CC2927?style=for-the-badge&logo=microsoftsqlserver&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)

**Ghafar Tajhiz** is an e-commerce solution for browsing and managing commercial kitchen, restaurant, and fast-food equipment. The solution contains a customer-facing storefront and a separate admin dashboard, built on shared Business Logic and Data Access layers.

</div>

---

## 📑 Table of Contents

- [Overview](#-overview)
- [Applications](#-applications)
- [Architecture](#-architecture)
- [Features](#-features)
- [Solution Structure](#-solution-structure)
- [Database Design](#-database-design)
- [Technology Stack](#-technology-stack)
- [Getting Started](#-getting-started)
- [Screenshots](#-screenshots)

---

## 📖 Overview

**Ghafar Tajhiz** is a multi-layer e-commerce platform developed with **ASP.NET Core MVC on .NET 8**, **Entity Framework Core**, and **SQL Server**.

The solution is designed for selling equipment used by restaurants, fast-food businesses, and industrial kitchens. It separates the customer shopping experience from administrative operations while sharing business rules and data access code across both web applications.

The project uses layered architecture and common application patterns to keep responsibilities separated and the codebase easier to maintain.


## 🖥 Applications

### 🛍 Customer Store

- User registration and login
- Product catalog and product details
- Product search, sorting, and pagination
- Shopping basket
- Checkout and order placement
- Order history
- Product comments
- Customer profile management

### ⚙️ Admin Dashboard

- Product management (create, edit, and delete)
- Category management (create, edit, and delete)
- Product image upload and deletion
- Order management
- Order approval and cancellation
- Order search and sorting

---

## 🏗 Architecture

The customer website and admin dashboard use the shared Business Logic and Data Access layers.

```mermaid
graph TD
    Store["Customer Store<br/>ASP.NET Core MVC"] --> Business["Business Logic Layer<br/>Services"]
    Admin["Admin Dashboard<br/>ASP.NET Core MVC"] --> Business
    Business --> Data["Data Access Layer<br/>Repositories and EF Core"]
    Data --> DB[("SQL Server")]
```

### Architectural approach

- **Presentation layer:** MVC controllers, Razor views, and static assets.
- **Business Logic layer:** application services and business rules.
- **Data Access layer:** entity models, repositories, database context, and migrations.
- **Dependency Injection:** manages dependencies between application layers.
- **Repository and Service patterns:** help separate data operations from application behavior.

---

## ✨ Features

### Architecture and Backend

- Layered architecture
- Repository pattern
- Service layer
- Dependency injection
- Entity Framework Core
- ASP.NET Identity and cookie-based authentication
- DTOs for transferring application data
- Asynchronous programming
- LINQ queries
- Data validation

### Storefront

- Product browsing and detail pages
- Product search and sorting
- Pagination
- Shopping basket and checkout flow
- Customer account and profile management
- Order history
- Product comments

### Administration

- Product and category CRUD operations
- Product image upload and deletion
- Order review and status management
- Order search and sorting

### Frontend

- Razor views and partial views
- HTML5 and CSS3
- JavaScript
- AJAX requests
- Responsive storefront and administration pages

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

*The tree highlights the main projects and folders; individual files may differ as development continues.*

---

## 🗄 Database Design

The data layer uses Entity Framework Core with a Code First approach. The primary domain entities include users, roles, categories, products, baskets, basket items, and comments. The order-related models support the store's checkout and administration workflows.

```mermaid
erDiagram
    CATEGORY ||--o{ PRODUCT : contains
    PRODUCT ||--o{ COMMENT : has
    USER ||--o{ BASKET : owns
    BASKET ||--o{ BASKETITEM : contains
    PRODUCT ||--o{ BASKETITEM : references
```

### Database practices

- Entity Framework Core Code First
- Entity relationships and foreign keys
- DataAnnotations validation
- Unique indexes where required
- Explicit delete behavior, such as cascade or restrict, according to relationship requirements
- EF Core migrations for schema changes

A separate `ProductImage` table is a suitable extension for a multi-image product gallery. Once it is added to the actual model and migrations, document its relationship with `Product` in the ER diagram as well.

---

## 🛠 Technology Stack

### Backend

- C#
- ASP.NET Core MVC (.NET 8)
- Entity Framework Core
- SQL Server
- ASP.NET Identity

### Frontend

- Razor Views
- HTML5
- CSS3
- JavaScript
- AJAX

### Development Tools

- Visual Studio 2022
- Git
- GitHub

---

## 🚀 Getting Started

### Prerequisites

- .NET 8 SDK
- SQL Server
- Visual Studio 2022 or another compatible .NET IDE

### Setup

1. Clone or download the repository.
2. Open the solution in Visual Studio.
3. Configure the SQL Server connection string in the appropriate application configuration file. Do not commit production credentials or secrets to source control.
4. Restore NuGet packages and build the solution.
5. Apply the Entity Framework Core migrations using the configured Data Access and startup projects.
6. Set the customer website or admin dashboard as the startup project, then run the application you want to use.

> The exact migration and startup-project settings depend on the solution configuration and should match the project's current EF Core setup.

---

## 📸 Screenshots

### Product List

<img width="1897" height="949" alt="Product List" src="https://github.com/user-attachments/assets/ca28dcd7-1d07-40e5-91c1-62f2918335c7" />

---

### Product Details

<img width="1915" height="978" alt="Product Details" src="https://github.com/user-attachments/assets/d80e1283-cebc-4055-b778-e3941bc8b7fa" />

---

### Shopping Basket

<img width="1914" height="981" alt="Shopping Basket" src="https://github.com/user-attachments/assets/22c25dd4-51c6-473d-9f98-7761a08b128e" />

---

### Customer Profile

<img width="1920" height="983" alt="Customer Profile" src="https://github.com/user-attachments/assets/ffcca4db-f7ea-46ba-aaf4-0b7748547b12" />

---

### Login Page

<img width="1920" height="984" alt="Login Page" src="https://github.com/user-attachments/assets/981bfa20-e9d7-4613-94d2-ff9c5ec1cfcd" />

---

### Admin Dashboard — Categories

<img width="1920" height="957" alt="Admin Categories" src="https://github.com/user-attachments/assets/829fab9b-7951-4fb6-a836-e084ba9c4ba8" />

---

### Admin Dashboard — Products

<img width="1915" height="982" alt="Admin Products" src="https://github.com/user-attachments/assets/ad1759ac-8a87-4e7a-aa4b-a3eb1f8ce068" />

---

### Admin Dashboard — Orders

<img width="1920" height="985" alt="Admin Orders" src="https://github.com/user-attachments/assets/b8665170-fc86-43a1-9d52-2206f38dd984" />

---

<div align="left">

**Made with ❤️**

</div>
