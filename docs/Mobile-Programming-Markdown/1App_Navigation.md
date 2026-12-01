<!-- Source page 1 -->

### APP NAVIGATION  

Building multi-screen apps with React Navigation

![Original page 1](assets/1App_Navigation/page-001.png)

<!-- Source page 2 -->

globalStyles.js  

Project Structure

![Original page 2](assets/1App_Navigation/page-002.png)

<!-- Source page 3 -->

### Introduction to React Navigation  

  
The Problem (Why we need it):  
- Unlike web browsers, mobile apps do not have built-in URL bars,  
  links (\<a\> tags), or native browser history. React Native does not  
  include navigation by default.  

The Solution:  
- React Navigation provides the industry-standard routing engine  
  to manage screen transitions.

![Original page 3](assets/1App_Navigation/page-003.png)

<!-- Source page 4 -->

### Required Installation Commands  

Before writing code, we must install the external dependencies via the  
terminal.  
- “npm install @react-navigation/native @react-navigation/native-stack”  
    - @react-navigation/native provides the navigation container  
    - @react-navigation/native-stack provides the stack routing system using  
      native platform animations.  
- “npx expo install react-native-screens react-native-safe-area-context”  
    - react-native-screens frees up memory by unmounting offscreen views  
    - react-native-safe-area-context ensures your content never hides behind  
      camera notches or phone navigation bars.

![Original page 4](assets/1App_Navigation/page-004.png)

<!-- Source page 5 -->

CONFIGURING A STACK NAVIGATOR

![Original page 5](assets/1App_Navigation/page-005.png)

<!-- Source page 6 -->

### How the Stack Navigator Works  

The Mental Model:  
- Think of the Stack Navigator like a physical deck of cards.  

How it operates:  
- When an app loads, it displays the base card (the initial route).  
- When you navigate to a new screen, you "push" a new card on top of the  
  deck.  
- When you press the device's back button, you "pop" the top card off,  
  revealing the exact state of the previous screen underneath.

![Original page 6](assets/1App_Navigation/page-006.png)

<!-- Source page 7 -->

### How the Stack Navigator Works  

- \<NavigationContainer\>:  
    - The master wrapper that manages navigation state; it must wrap the  
      entire app.  
- createNativeStackNavigator()  
    - Creates the stack controller objects.  
    - Stack.Navigator:  
    - Holds all available routes. initialRouteName sets the default  
      opening screen.  
    - Stack.Screen:  
    - Links a string identifier (name) to an actual imported screen  
      component.

![Original page 7](assets/1App_Navigation/page-007.png)

<!-- Source page 8 -->

App.js

![Original page 8](assets/1App_Navigation/page-008.png)

<!-- Source page 9 -->

MOVING BETWEEN MULTIPLE SCREENS

![Original page 9](assets/1App_Navigation/page-009.png)

<!-- Source page 10 -->

### The Navigation Prop  

Users must be able to move forward to new content and go back to where  
they started.  

How:  
- Any component registered inside \<Stack.Screen\> automatically receives a  
  navigation prop.  
- navigation.navigate('ScreenName'): Jumps forward to the target screen.  
- navigation.goBack(): Pops the current screen off the stack, returning to the  
  previous screen.

![Original page 10](assets/1App_Navigation/page-010.png)

<!-- Source page 11 -->

Homescreen.js Screentwo.js

![Original page 11](assets/1App_Navigation/page-011.png)

<!-- Source page 12 -->

PASSING PARAMETERS/DATA BETWEEN  
SCREENS

![Original page 12](assets/1App_Navigation/page-012.png)

<!-- Source page 13 -->

### The Navigation Prop  

Screens often need to communicate. For example, selecting an item in a list  
requires sending the item's name or ID to the details screen so it knows what to  
display.  

How:  
- Sending Data: Pass an object as the second argument in  
  navigate:navigation.navigate('TargetScreen', \{ key: value \})  
- Receiving Data: The target screen receives a route prop automatically.  
  Access the passed data using route.params.key.

![Original page 13](assets/1App_Navigation/page-013.png)

<!-- Source page 14 -->

Homescreen.js Screenthree.js

![Original page 14](assets/1App_Navigation/page-014.png)
