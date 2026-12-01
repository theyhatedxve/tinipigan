<!-- Source page 1 -->

### DATA FETCHING  

Connecting Your App to the Outside World

![Original page 1](assets/3Data_Fetching/page-001.png)

<!-- Source page 2 -->

ASYNCHRONOUS JAVASCRIPT

![Original page 2](assets/3Data_Fetching/page-002.png)

<!-- Source page 3 -->

- JavaScript normally runs code one line at a time (synchronously).  
- If a task takes a long time (like downloading data), the whole  
  app would freeze.  
- Asynchronous code allows the app to start a long task, move on  
  to run other code in the background, and then come back to  
  the long task when it's finished.  
- A “Promise” is a JavaScript object that represents a task that  
  hasn't finished yet. Think of it like a restaurant buzzer.  
- You place an order, they hand you a buzzer (the Promise). You  
  can go sit down (app keeps running). When the food is ready,  
  the buzzer flashes (the Promise "resolves").

![Original page 3](assets/3Data_Fetching/page-003.png)

<!-- Source page 4 -->

ASYNC/AWAIT

![Original page 4](assets/3Data_Fetching/page-004.png)

<!-- Source page 5 -->

- Async / Await: This is modern syntax that makes Asynchronous  
  code easier to read.  
- async goes in front of a function to tell React: "This function  
  contains background tasks.“  
- await goes in front of a Promise to say: "Pause this specific  
  function right here until the background task finishes."

![Original page 5](assets/3Data_Fetching/page-005.png)

<!-- Source page 6 -->

- No Array: The effect runs after every single render (rarely used, can  
  cause infinite loops).  
- Empty Array \[\]: The effect runs only once when the component first  
  appears (Mounts). Perfect for initial data fetching.  
- Array with Variables \[stateName\]: The effect runs on the first render,  
  and then only if the variables inside the array have changed (Update  
  phase).

![Original page 6](assets/3Data_Fetching/page-006.png)

<!-- Source page 7 -->

style.js  

Project Structure

![Original page 7](assets/3Data_Fetching/page-007.png)

<!-- Source page 8 -->

App.js

![Original page 8](assets/3Data_Fetching/page-008.png)

<!-- Source page 9 -->

LocalApiExample.js

![Original page 9](assets/3Data_Fetching/page-009.png)

<!-- Source page 10 -->

RestApiExample  
.js  

First half

![Original page 10](assets/3Data_Fetching/page-010.png)

<!-- Source page 11 -->

Second half

![Original page 11](assets/3Data_Fetching/page-011.png)
