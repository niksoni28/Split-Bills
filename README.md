# Split Bills

**Assessment ID:** INT-03 (jStack Full Stack Developer Intern)

Friends share expenses on a trip. Anyone can pay for something, and the app works out who owes whom.

**Database chosen:** MongoDB (local, accessed through Mongoose)

**Stack:** Node.js with Express (backend), React with Vite (frontend), JavaScript, JWT for login.

## Features

- Login with a seeded user (email and password) that returns a JWT. There is no registration.
- Create a group by picking members from the seeded users. The creator is always a member and a group needs at least 2 members.
- List the groups you belong to.
- Add an expense to a group. It is split equally among all members.
- See a group's expenses (newest first) and each member's balance.
- Only group members can see or add to a group. Everyone else gets 403.
- Bonus: "who pays whom" suggestions, for example "Harshita pays Nikhil ₹333.33".

All money is stored and sent as integers in paise (90000 means ₹900). The frontend shows it as rupees (₹900.00).

## Demo users

The seed script creates three users. All of them use the password `password123`.

| Name | Email |
|---|---|
| Nikhil | nikhil@gmail.com |
| Pragati | pragati@gmail.com |
| Harshita | harshita@gmail.com |

## How to run

### Requirements

- Node.js 18 or newer
- MongoDB running locally on `127.0.0.1:27017` (or a MongoDB Atlas connection string)

### Backend

```
cd backend
npm install
cp .env.example .env
npm run seed
npm run dev
```

On Windows Command Prompt, use `copy .env.example .env` instead of `cp`.

- `.env.example` shows the three settings: `PORT`, `MONGODB_URI` and `JWT_SECRET`. Open `.env` and change `JWT_SECRET` to any long random text.
- `npm run seed` creates the demo users. It also clears all existing users, groups and expenses, so it can be run again at any time to reset the data.
- The API runs on `http://localhost:5000`. Open `http://localhost:5000/health` to check it.

### Frontend

Open a second terminal:

```
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` and sign in with one of the demo users.

The frontend calls the backend through a Vite proxy: any request to `/api` is forwarded to `http://localhost:5000`. If you change the backend `PORT`, change the target in `frontend/vite.config.js` as well.

## API

All routes except `/auth/login` and `/health` need the header `Authorization: Bearer <token>`.

| Method | Route | What it does |
|---|---|---|
| POST | `/auth/login` | Body `{ email, password }`. Returns `{ token, user }`. |
| GET | `/auth/me` | Returns the logged-in user. |
| GET | `/users` | Lists the seeded users, used by the member picker. |
| POST | `/groups` | Body `{ name, memberIds }`. Creates a group. |
| GET | `/groups` | Groups the logged-in user belongs to. |
| GET | `/groups/:id` | Members with balances, who-pays-whom suggestions and expenses (newest first). |
| POST | `/groups/:id/expenses` | Body `{ description, amount, paidBy }`. Amount is in paise. |

Status codes:

- `400` for invalid input, with a clear message.
- `401` for a missing or invalid token, or a wrong password.
- `403` when the user is not a member of the group.
- `404` when the group does not exist.

Validation rules checked on the backend:

- Group name is required, up to 50 characters.
- `memberIds` must be valid user ids of existing users. Duplicates are removed and the creator is added automatically. The final group needs at least 2 members.
- Expense description is required, up to 100 characters.
- Expense amount must be a whole number between 100 and 10000000 paise (₹1 to ₹1,00,000).
- `paidBy` must be a member of the group.

## Project structure

```
Split-Bills/
├── backend/
│   ├── .env.example
│   ├── package.json
│   └── src/
│       ├── server.js
│       ├── app.js
│       ├── seed.js
│       ├── config/db.js
│       ├── models/          User, Group, Expense
│       ├── controllers/     auth, user, group, expense
│       ├── routes/          auth, user, group
│       ├── middleware/      auth, loadGroup, errorHandler
│       └── utils/           split, settlements, formatExpense, asyncHandler
└── frontend/
    ├── vite.config.js
    └── src/
        ├── api.js
        ├── context/         AuthContext
        ├── pages/           LoginPage, GroupsPage, GroupPage
        ├── components/      Topbar, CreateGroupForm, AddExpenseForm,
        │                    BalanceList, Suggestions, ExpenseList, ProtectedRoute
        └── utils/           money
```

## Questions

### 1. How do you split an amount that doesn't divide equally, and why must the shares add up exactly?

I work in whole paise, because paise cannot be divided any further. I divide the amount by the number of members and round down to get a base share. The paise left over (the amount modulo the number of members) are given out one each to the first members in the list. So ₹100.00 (10000 paise) among 3 people gives 3334, 3333 and 3333 paise.
The shares must add up exactly to the total because money cannot appear or disappear. If each person simply got 3333 paise, the three shares would add up to 9999, so one paisa of the bill would belong to nobody. Over many expenses these errors would pile up, the balances would no longer add up to zero, and someone would be asked to pay or receive money that does not exist.

### 2. Do you store balances or calculate them from expenses each time? What is the trade-off?

I calculate them every time from the expenses. `GET /groups/:id` loads the group's expenses and, for each member, adds what they paid and subtracts their share of every expense. Nothing about balances is saved in the database.
The advantage is that the expenses are the only source of truth. A balance can never be wrong or out of sync with the expenses, and I do not need extra update code or database transactions every time an expense is added. If expense editing or deleting is added later, balances will still be correct automatically.
The disadvantage is speed. Every request reads all the expenses of the group, so it gets slower as a group grows to thousands of expenses. Stored balances would be faster to read, but every write would also have to update them safely, and a bug or a failed update would leave wrong numbers behind. For a trip group with a few dozen expenses, calculating is simple and fast enough. For a much larger app I would calculate with a database aggregation, or store balances and keep them in sync inside a transaction.

## Who pays whom (bonus)

The balances are split into people who are owed money and people who owe money. The biggest debtor is matched with the biggest creditor, who is paid the smaller of the two amounts. This settles at least one person completely in each step, so a group of `n` people needs at most `n - 1` payments. The code is in `backend/src/utils/settlements.js`.

## What I skipped or would improve with more time

- Unit tests for the split, balance and settlement functions. I tested them by running checks by hand, but there is no test suite in the repository.
- "Settle up": recording a real payment between two members so that the balances change. At the moment the suggestions are only shown.
- Unequal splits, such as by percentage or by exact amounts.
- Editing and deleting expenses, and adding or removing members after a group is created.
- Rate limiting on the login route, a stronger password setup than the shared demo password, and storing the token in an httpOnly cookie instead of `localStorage`.
- Testing the layout on more real phone screens. The styles are responsive but I only checked them by resizing the browser.
