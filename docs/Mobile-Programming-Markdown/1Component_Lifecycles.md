<!-- Source page 1 -->

COMPONENT  
LIFECYCLES  
Tracking the Birth, Life, and Death of UI Components

![Original page 1](assets/1Component_Lifecycles/page-001.png)

<!-- Source page 2 -->

3 PHASES OF THE LIFECYCLE

![Original page 2](assets/1Component_Lifecycles/page-002.png)

<!-- Source page 3 -->

1\) Mounting (Birth): The component is created and placed on the  
screen for the very first time. Think of this as putting a brand-new  
TV on a table. It didn't exist there before; now it does.  

2\) Updating (Life / Redraw): The component is already on the  
screen, but new data arrives. It clears the old visual and redraws  
itself to reflect the new data. Think of this as changing the  
channel—the TV stays on the table, but the picture updates.  

3\) Unmounting (Death): The component is completely removed  
from the screen and erased from the device's memory. Think of  
this as throwing the TV in the trash. It is completely gone.

![Original page 3](assets/1Component_Lifecycles/page-003.png)

<!-- Source page 4 -->

TAKEAWAYS TO KEEP IN MIND

![Original page 4](assets/1Component_Lifecycles/page-004.png)

<!-- Source page 5 -->

1\) Functional Execution: A functional component is just a regular  
JavaScript function.  
- Every time it needs to update, JavaScript runs every single line  
  of code inside that function from top to bottom to figure out  
  what the new UI should look like.  

2\) State Updates Drive Re-renders: A component is lazy; it will not  
redraw its UI on its own.  
- Calling a state setter (like setNumber) is the specific trigger  
  that forces the component to run its function again (the  
  Update Phase).

![Original page 5](assets/1Component_Lifecycles/page-005.png)

<!-- Source page 6 -->

3\) Prop Changes Trigger Updates: If a Parent component updates  
and passes new data (props) down to a Child component, the  
Child is forced to run its own function again to display that new  
data.  

4\) Conditional Rendering: You don't "hide" components with CSS in  
React.  
- You use JavaScript logic (like isAlive \&\& \<Component/\>) to  
  decide if a component is Mounted (exists in memory) or  
  Unmounted (erased from memory).  
- Take note “isAlive” is just a naming convention

![Original page 6](assets/1Component_Lifecycles/page-006.png)

<!-- Source page 7 -->

style.js  

Project Structure

![Original page 7](assets/1Component_Lifecycles/page-007.png)

<!-- Source page 8 -->

Child.js

![Original page 8](assets/1Component_Lifecycles/page-008.png)

<!-- Source page 9 -->

App.js

![Original page 9](assets/1Component_Lifecycles/page-009.png)
