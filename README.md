# SmartShelf: Panel Guide (demo script + how the code works)

## 1. Five-minute demo script
1. **Open the live link.** Say: "SmartShelf decides the right shelf for each product."
2. **Log in** (`admin` / `shelf123`). Say: "Warehouse staff log in first."
3. **Choose a category: Electronics.** Say: "A warehouse handles one category at a time, so each has its own storage rule and colour theme."
4. **Dashboard.** Point out the storage rule banner, shelf count and capacity used. Say: "Staff see how full the warehouse is at a glance."
5. **Products, then Add product:** add *Laptop*, 35 × 25 × 3 cm, 1.8 kg, priority High. Say: "The storage requirement is automatic for the category: Dry, anti-static."
6. **Smart Allocation:** select the Laptop. Show the **Best match** (A-01). Say: "It is an easy-access shelf with enough space, and the product is high priority."
7. **Open "Why other shelves were skipped".** Say: "B-01 is Standard, not anti-static. C-02 is full. SmartShelf explains every rejection."
8. **Press Allocate.** Show the toast, then Stock Movements to show the recorded history.
9. **Edge case 1:** add a product with storage requirement **Special**. The page says no shelf provides it.
10. **Edge case 2:** add a 130 × 80 × 12 cm TV. The page says no shelf has sufficient capacity or size.
11. **Alerts page.** Show full shelves and unallocated products. Say: "Staff stay in control; SmartShelf only suggests."

## 2. How the allocation logic works (the part to know best)
For every shelf, the function `why(product, shelf)` runs three checks in order:
1. **Storage condition:** the shelf's condition must equal the product's requirement.
2. **Dimensions:** length, width and height of the product must fit inside the shelf.
3. **Capacity:** the shelf's free units must be at least the product's weight × 10. (This ×10 is a prototype assumption that turns weight into capacity units.)

A shelf that fails any check is rejected with a reason. The remaining shelves are ranked by score:
- base score 2
- +3 if the product is High priority and the shelf is "Easy access"
- +1 if the product is Low priority and the shelf is "High level" (keeps easy shelves free for fast-moving items)
- plus a small bonus for leaving less empty space

The highest score is the **Best match**. When staff press Allocate, the checks run again before the shelf's used capacity is updated and the movement is recorded.

## 3. Questions the panel may ask
- **"Where is the data stored?"** In the browser's localStorage for this prototype, separate for each category. The next step is Supabase so all users share the same data.
- **"Is the login secure?"** It is a front-end demo. A real version would use Supabase Auth.
- **"Your deck says React."** The prototype is built with plain HTML, CSS and JavaScript so it runs without installation. React components are the planned upgrade. (Decide with your team how you want to explain this before the panel.)
- **"What about sensors?"** They are future scope, as in the deck: weight sensors for real-time monitoring.
- **"Why one category at a time?"** Each category has different storage rules, so separating them makes the matching accurate and the rules clear.
- **"What if a shelf becomes unavailable?"** Not built yet. It is the next feature: mark a shelf unavailable and relocate its products.
