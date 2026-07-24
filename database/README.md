# SkillSwap — MongoDB Data Design

This project uses **MongoDB (NoSQL)** exclusively — there is **no MySQL** anywhere in the stack.
Mongoose is used as the ODM on the Node/Express server.

## Why NoSQL here
- `UserSkills` and `LearningGoals` from the original relational design are embedded directly inside the `User` document as sub-arrays (`skillsToTeach`, `skillsToLearn`) since they're always read/written together with the user.
- Everything else that needs independent querying, growth, or its own lifecycle (Skills, SwapRequests, Sessions, Messages, Reviews, Notifications, Badges, Announcements, Categories) is its own collection, referenced by ObjectId — similar to foreign keys, but resolved with `.populate()`.

## Collections

| Collection | Purpose | Replaces (old SQL table) |
|---|---|---|
| `users` | Profile, auth, embedded skills/goals, stats, badges, bookmarks | `Users`, `UserSkills`, `LearningGoals` |
| `categories` | Skill categories | — (new) |
| `skills` | Master skill list | `Skills` |
| `swaprequests` | Swap requests between users | `SwapRequests` |
| `sessions` | Scheduled sessions + progress + resources | `Sessions` |
| `messages` | Chat messages | `Messages` |
| `reviews` | Ratings & reviews | `Reviews` |
| `badges` | Badge definitions | `Badges` |
| `notifications` | User notifications | `Notifications` |
| `announcements` | Admin announcements | — (new, admin panel) |

## Seeding

```bash
cd server
npm install
npm run seed
```

This connects using `MONGO_URI` from `server/.env`, wipes categories/skills/badges, and creates:
- An admin account (`ADMIN_EMAIL` / `ADMIN_PASSWORD` from `.env`)
- 3 demo users (Alice, Bob, Priya) with skills/goals pre-filled so the **Matching Engine** has real data to work with immediately (Alice ↔ Bob is a perfect mutual match: Python ⇄ UI Design).

## Local MongoDB

Either run MongoDB locally:
```bash
mongod --dbpath ./data
```
or use a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster and paste its connection string into `MONGO_URI`.
