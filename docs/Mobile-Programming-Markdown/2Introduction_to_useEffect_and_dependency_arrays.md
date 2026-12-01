<!-- Source page 1 -->

INTRODUCTION TO USEEFFECT  
AND DEPENDENCY ARRAYS  
Managing Side Effects and Controlling Component Execution

![Original page 1](assets/2Introduction_to_useEffect_and_dependency_arrays/page-001.png)

<!-- Source page 2 -->

WHAT IS THE USEEFFECT HOOK?

![Original page 2](assets/2Introduction_to_useEffect_and_dependency_arrays/page-002.png)

<!-- Source page 3 -->

- In React, the main job of a component function is to return UI.  
- A "side effect" is anything that happens outside of simply  
  returning that UI—like fetching data from the internet, setting up  
  a timer, or manually interacting with the device screen.  
- useEffect is a hook that tells React: "After you finish rendering the  
  UI to the screen, run this extra piece of code."

![Original page 3](assets/2Introduction_to_useEffect_and_dependency_arrays/page-003.png)

<!-- Source page 4 -->

WHAT IS A DEPENDENCY ARRAY?

![Original page 4](assets/2Introduction_to_useEffect_and_dependency_arrays/page-004.png)

<!-- Source page 5 -->

- By default, useEffect runs its code after every single render.  
- The dependency array is the second argument you pass to  
  useEffect (written as \[\]).  
- It acts as a strict set of rules that tells React exactly when to  
  execute the effect, preventing your app from running heavy  
  background tasks unnecessarily.  
- Syntax:  
    - useEffect( function , dependencyArray );  
    - useEffect( ( ) =\> \{ \} , \[\] );

![Original page 5](assets/2Introduction_to_useEffect_and_dependency_arrays/page-005.png)

<!-- Source page 6 -->

- No Array: The effect runs after every single render (rarely used, can  
  cause infinite loops).  
- Empty Array \[\]: The effect runs only once when the component first  
  appears (Mounts). Perfect for initial data fetching.  
- Array with Variables \[stateName\]: The effect runs on the first render,  
  and then only if the variables inside the array have changed (Update  
  phase).

![Original page 6](assets/2Introduction_to_useEffect_and_dependency_arrays/page-006.png)

<!-- Source page 7 -->

style.js  

Project Structure

![Original page 7](assets/2Introduction_to_useEffect_and_dependency_arrays/page-007.png)

<!-- Source page 8 -->

App.js  

First half

![Original page 8](assets/2Introduction_to_useEffect_and_dependency_arrays/page-008.png)

<!-- Source page 9 -->

Second half

![Original page 9](assets/2Introduction_to_useEffect_and_dependency_arrays/page-009.png)
