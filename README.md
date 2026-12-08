# OnlineCourses
React homework

## Signed-in home

Successful login opens `/home`. The account icon includes a Log out option. The local
Vite account API restores the signed-in user on refresh using an HttpOnly cookie;
sessions expire after seven days or a server restart.

Course cards use the current account's `inProgressCourses` in `src/data/users.json`:

```json
{
  "inProgressCourses": [{ "courseId": "ui-ux", "progress": 65 }]
}
```

Supported course IDs are `ui-ux`, `cpp`, and `javascript`. Course titles, covers, and
instructors are defined in `src/data/learningCourses.js`. Missing or empty progress
shows only the home heading and search. Completed, unstarted, and unknown courses
are omitted. Logout does not remove saved progress. No sample progress is added to
real accounts; lesson completion and progress-writing functionality are not yet built.

The account API runs with `npm run dev` and `npm run preview`; static build hosting
requires a separate backend. Run `node --test tests/home.test.mjs` for the home and
session checks, which use isolated temporary account files.
