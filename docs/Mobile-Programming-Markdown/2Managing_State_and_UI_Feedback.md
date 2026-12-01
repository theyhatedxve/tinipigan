<!-- Source page 1 -->

MANAGING STATE \& UI  
FEEDBACK  
Lifting State, Context API, and Loading/Error Handling

![Original page 1](assets/2Managing_State_and_UI_Feedback/page-001.png)

<!-- Source page 2 -->

style.js  

Project  
Structure

![Original page 2](assets/2Managing_State_and_UI_Feedback/page-002.png)

<!-- Source page 3 -->

WHAT IS “LIFTING STATE UP”?

![Original page 3](assets/2Managing_State_and_UI_Feedback/page-003.png)

<!-- Source page 4 -->

- The Problem: In React, data only flows downwards (from Parent  
  to Child).  
    - Two sibling components cannot directly share state with each  
      other.  
- The Solution: If Sibling A and Sibling B need the same data, you  
  "lift" the state up to their closest common Parent component.  
    - The Parent holds the state and passes it down to both children as  
      props.

![Original page 4](assets/2Managing_State_and_UI_Feedback/page-004.png)

<!-- Source page 5 -->

LiftingStateChild.js

![Original page 5](assets/2Managing_State_and_UI_Feedback/page-005.png)

<!-- Source page 6 -->

LiftingState  
Parent.js

![Original page 6](assets/2Managing_State_and_UI_Feedback/page-006.png)

<!-- Source page 7 -->

THE PROBLEM OF “PROP DRILLING”

![Original page 7](assets/2Managing_State_and_UI_Feedback/page-007.png)

<!-- Source page 8 -->

- When you lift state too high in a large app, you are forced to  
  pass props through many middle components that don't  
  actually need the data—they just act as a bridge.  
- This messy chain is called Prop Drilling.

![Original page 8](assets/2Managing_State_and_UI_Feedback/page-008.png)

<!-- Source page 9 -->

PropDrilling  
Example.js

![Original page 9](assets/2Managing_State_and_UI_Feedback/page-009.png)

<!-- Source page 10 -->

INTRODUCTION TO GLOBAL STATE  
(CONTEXT API)

![Original page 10](assets/2Managing_State_and_UI_Feedback/page-010.png)

<!-- Source page 11 -->

- The Context API acts like a global "teleportation system" for your  
  data.  
- Instead of passing props down a chain, you wrap your app in a  
  Provider.  
- Any component inside, no matter how deep, can instantly grab  
  the data it needs using the useContext hook.

![Original page 11](assets/2Managing_State_and_UI_Feedback/page-011.png)

<!-- Source page 12 -->

ContextExample.js

![Original page 12](assets/2Managing_State_and_UI_Feedback/page-012.png)

<!-- Source page 13 -->

ThemeContext.js

![Original page 13](assets/2Managing_State_and_UI_Feedback/page-013.png)

<!-- Source page 14 -->

HANDLING LOADING \& ERROR STATES

![Original page 14](assets/2Managing_State_and_UI_Feedback/page-014.png)

<!-- Source page 15 -->

- When fetching data asynchronously, the UI shouldn't just stay  
  blank.  
- We manage this by creating three distinct states:  
    - isLoading (boolean),  
    - error (string/null)  
    - actual data.  
- We use standard conditional rendering (if/else) to show  
    - a spinner,  
    - an error message,  
    - or the data.

![Original page 15](assets/2Managing_State_and_UI_Feedback/page-015.png)

<!-- Source page 16 -->

DataFetcher.js

![Original page 16](assets/2Managing_State_and_UI_Feedback/page-016.png)

<!-- Source page 17 -->

FeedbackUI.js

![Original page 17](assets/2Managing_State_and_UI_Feedback/page-017.png)
