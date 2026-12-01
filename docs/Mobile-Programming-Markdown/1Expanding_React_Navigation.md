<!-- Source page 1 -->

### ADVANCED NAVIGATION  

Implementing Bottom Tab Navigators

![Original page 1](assets/1Expanding_React_Navigation/page-001.png)

<!-- Source page 2 -->

WHAT IS TAB NAVIGATION

![Original page 2](assets/1Expanding_React_Navigation/page-002.png)

<!-- Source page 3 -->

- Tab navigation allows users to switch between different main  
  sections of an app using a persistent menu bar at the bottom of  
  the screen.  
- Unlike Stack Navigation (which pushes screens on top of each  
  other), Tab Navigation keeps each screen's state alive in the  
  background while you switch between them.

![Original page 3](assets/1Expanding_React_Navigation/page-003.png)

<!-- Source page 4 -->

REQUIRED SETUP

![Original page 4](assets/1Expanding_React_Navigation/page-004.png)

<!-- Source page 5 -->

Before writing the code, React Navigation requires specific  
packages. Run these commands in your VS Code terminal:  
- Install the core navigation library:  
    - npm install @react-navigation/native  
- Install Expo-specific dependencies:  
    - npx expo install react-native-screens  
      react-native-safe-area-context  
- Install the bottom tabs package:  
    - npm install @react-navigation/bottom-tabs

![Original page 5](assets/1Expanding_React_Navigation/page-005.png)

<!-- Source page 6 -->

3 CORE COMPONENTS

![Original page 6](assets/1Expanding_React_Navigation/page-006.png)

<!-- Source page 7 -->

- NavigationContainer: The wrapper that manages the app's  
  navigation tree and state. It must wrap all navigators at the very  
  root of your app.  
- createBottomTabNavigator(): A function that returns two  
  components: Tab.Navigator (the menu bar itself) and  
  Tab.Screen (the individual tabs).  
- Tab.Screen: Defines the name of the tab in the menu and the  
  actual React Component to display when that tab is tapped.

![Original page 7](assets/1Expanding_React_Navigation/page-007.png)

<!-- Source page 8 -->

style.js  

Project Structure

![Original page 8](assets/1Expanding_React_Navigation/page-008.png)

<!-- Source page 9 -->

App.js

![Original page 9](assets/1Expanding_React_Navigation/page-009.png)

<!-- Source page 10 -->

HomeScreen.js

![Original page 10](assets/1Expanding_React_Navigation/page-010.png)

<!-- Source page 11 -->

ProfileScreen.js

![Original page 11](assets/1Expanding_React_Navigation/page-011.png)
