<!-- Source page 1 -->

UI CORE COMPONENTS  
\& FLEXBOX LAYOUTS  
Building Responsive Mobile Interfaces

![Original page 1](assets/1UI-Core-Components-Flexbox-Layouts/page-001.png)

<!-- Source page 2 -->

INTRODUCTION TO JSX SYNTAX \& CORE UI COMPONENTS

![Original page 2](assets/1UI-Core-Components-Flexbox-Layouts/page-002.png)

<!-- Source page 3 -->

React vs React Native Libraries

| HTML / React Web | React Native |
| --- | --- |
| \<div\> | \<View\> |
| \<p\> | \<Text\> |
| \<h1\> | \<Text\> with styling |
| \<img\> | \<Image\> |
| \<input\> | \<TextInput\> |
| \<button\> | \<Button\> / (\<Pressable\> / \<TouchableOpacity\>) |

![Original page 3](assets/1UI-Core-Components-Flexbox-Layouts/page-003.png)

<!-- Source page 4 -->

| Component | What It Is | How to Use It |
| --- | --- | --- |
| \<View\> | The fundamental container. Equivalent to a \<div\><br>in web development. | Wrapping other components or<br>creating boxes/cards. |
| \<Text\> | The only component that can display words. | Wrapping any string of text. |
| \<Image\> | Displays local or web images. | Requires a source prop (e.g.,<br>source=\{\{uri: 'url'\}\}). |
| \<TextInput\> | A field for users to type data into. | Capturing passwords, usernames, or<br>search queries. |
| \<TouchableOpacity\> | A wrapper that makes any view respond to taps. | Creating interactive custom buttons. |

![Original page 4](assets/1UI-Core-Components-Flexbox-Layouts/page-004.png)

<!-- Source page 5 -->

THE STYLESHEET API

![Original page 5](assets/1UI-Core-Components-Flexbox-Layouts/page-005.png)

<!-- Source page 6 -->

- An API or Application Programming Interface is an  
  interface that allows one piece of software to  
  interact with another.  
- The StyleSheet API is React Native's built-in tool that  
  translates JavaScript style objects into the actual  
  native rendering instructions for iOS and Android  
  displays.  
- You use it by importing StyleSheet from  
  'react-native', calling StyleSheet.create(\{ ... \}), and  
  passing the resulting objects to your components  
  via the style prop.

![Original page 6](assets/1UI-Core-Components-Flexbox-Layouts/page-006.png)

<!-- Source page 7 -->

MASTERING FLEXBOX

![Original page 7](assets/1UI-Core-Components-Flexbox-Layouts/page-007.png)

<!-- Source page 8 -->

- Flexbox is the algorithm used to dynamically space and align items on varying screen sizes.  
- Mental Checklist:  

1\. What is my main axis? (flexDirection determines if items stack top-to-bottom or left-to-right).  
2\. How are children distributed along it? (justifyContent spaces items out along that main axis).  
3\. How are children positioned across it? (alignItems centers or stretches items perpendicular to  
the main axis)  
4\. How much space does each child take? (flex, width, height determine the sizing rules).  
5\. How much space exists between/around things? (gap, margin, padding control the breathing  
room).

![Original page 8](assets/1UI-Core-Components-Flexbox-Layouts/page-008.png)

<!-- Source page 9 -->

![Original page 9](assets/1UI-Core-Components-Flexbox-Layouts/page-009.png)
