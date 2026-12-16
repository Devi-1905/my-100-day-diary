MY 100-DAY DIARY — EDITABLE DAY CONTENT PATCH

WHAT THIS ADDS
- An editor inside each day's detail window.
- Editable title, content idea, shot list, hook, editing plan and caption.
- Save and restore the original idea.
- Custom day titles appear in the day cards.
- Custom edits persist in the same browser/device using localStorage.

IMPORTANT
- This patch does not replace your existing index.html or existing planner files.
- It does not yet sync custom edits between devices or user accounts.
- Supabase cloud saving/login must be implemented separately with user-specific
  database tables and Row Level Security.

INSTALL
1. Extract this ZIP on your computer.
2. Upload editable-days.js to the ROOT of your GitHub repository
   (the same folder as index.html).
3. Open index.html in GitHub and click Edit.
4. Find the very last line: </script></body></html>
5. Change the ending to:

   </script>
   <script src="./editable-days.js"></script>
   </body>
   </html>

6. Commit the changes.
7. Wait for GitHub Pages to publish, then refresh the website.
8. Open any day and tap "Edit this day's content".

Do not replace your existing index.html with a partial file.
