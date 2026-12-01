<!-- Source page 1 -->

USER INTERACTIVITY \&  
DYNAMIC LISTS  
Building dynamic, responsive apps with React Native

![Original page 1](assets/1User_Interactivity_and_Dynamic_Lists/page-001.png)

<!-- Source page 2 -->

External  
App.js Style  

Project  
Structure

![Original page 2](assets/1User_Interactivity_and_Dynamic_Lists/page-002.png)

<!-- Source page 3 -->

INTRODUCTION TO THE USESTATE  
HOOK

![Original page 3](assets/1User_Interactivity_and_Dynamic_Lists/page-003.png)

<!-- Source page 4 -->

What is it?  
- useState() is a React function that gives your app a "memory.“  
- It allows variables to change over time (like a score going up).  

The Syntax:  
- const \[value, setValue\] = useState(initialValue);  
- value: The current data.  
- setValue: The specific function used to change that data.  

The Magic:  
- Whenever you call setValue, React Native automatically  
  refreshes (re-renders) the screen to show the new data.

![Original page 4](assets/1User_Interactivity_and_Dynamic_Lists/page-004.png)

<!-- Source page 5 -->

![Original page 5](assets/1User_Interactivity_and_Dynamic_Lists/page-005.png)

<!-- Source page 6 -->

CAPTURING TEXT INPUT

![Original page 6](assets/1User_Interactivity_and_Dynamic_Lists/page-006.png)

<!-- Source page 7 -->

The Component:  
- React Native uses \<TextInput\> to capture keyboard typing  
  instead of HTML's \<input\>.  

onChangeText:  
- This prop fires a function every single time a user types or deletes  
  a character.  

Controlled Input:  
- We tie the \<TextInput\> directly to a useState variable so the app  
  always knows exactly what is currently typed in the box.

![Original page 7](assets/1User_Interactivity_and_Dynamic_Lists/page-007.png)

<!-- Source page 8 -->

![Original page 8](assets/1User_Interactivity_and_Dynamic_Lists/page-008.png)

<!-- Source page 9 -->

HANDLING TOUCH EVENTS

![Original page 9](assets/1User_Interactivity_and_Dynamic_Lists/page-009.png)

<!-- Source page 10 -->

No "Clicks":  
- Mobile devices use touch events instead of mouse clicks.  

Custom Buttons:  
- While \<Button\> exists, developers usually use  
  \<TouchableOpacity\> or \<Pressable\> because they can be  
  styled freely with Flexbox.  

Visual Feedback:  
- \<TouchableOpacity\> briefly fades out when tapped, proving to  
  the user that the app registered their physical touch.  

onPress :  
- This prop triggers an action when tapped.

![Original page 10](assets/1User_Interactivity_and_Dynamic_Lists/page-010.png)

<!-- Source page 11 -->

![Original page 11](assets/1User_Interactivity_and_Dynamic_Lists/page-011.png)

<!-- Source page 12 -->

EFFICIENT LISTS WITH FLATLIST

![Original page 12](assets/1User_Interactivity_and_Dynamic_Lists/page-012.png)

<!-- Source page 13 -->

The Problem:  
- Rendering a list of 1,000 items all at once will crash a mobile  
  phone.  

The Solution:  
- \<FlatList\> only renders the items currently visible on the screen. As  
  you scroll, it recycles the off-screen items (Lazy Loading).  

Required Props:  
- data: The array of data you want to display.  
- renderItem: The UI blueprint for a single row.  
- keyExtractor: A unique ID for each row so React Native can  
  track them efficiently.

![Original page 13](assets/1User_Interactivity_and_Dynamic_Lists/page-013.png)

<!-- Source page 14 -->

![Original page 14](assets/1User_Interactivity_and_Dynamic_Lists/page-014.png)
