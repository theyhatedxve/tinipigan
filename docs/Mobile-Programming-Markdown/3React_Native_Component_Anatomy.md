<!-- Source page 1 -->

ANATOMY OF A REACT  
NATIVE FUNCTIONAL  
COMPONENT  
Mobile App Start

![Original page 1](assets/3React_Native_Component_Anatomy/page-001.png)

<!-- Source page 2 -->

SETUP GUIDE

![Original page 2](assets/3React_Native_Component_Anatomy/page-002.png)

<!-- Source page 3 -->

1\. Must have node.js installed, and Expo Go app installed in smartphone.  

2\. Create a folder, then open it in VSCode  

3\. Run the command “npx create-expo-app FirstMobileApp --template blank”, you can replace  
“FirstMobileApp” with your preferred name for your project.  

4\. You’ll be asked to “Select an Expo SDK version” use your up or down arrow keys to select “Latest  
(SDK 57)” then press enter and wait for it to finish downloading and extracting every project files  
needed, if this is your first time doing it, it will take around 5 to 10mins or longer for it also depends on  
your internet connection.  

5\. Once it’s done it will output this on your terminal, and you will see another folder inside your created  
folder navigate to it by typing “cd \<foldername\>”, don’t mind the npm commands.

![Original page 3](assets/3React_Native_Component_Anatomy/page-003.png)

<!-- Source page 4 -->

6\. Run the command “npx expo start”, then open your Expo Go app and either scan the QR code or enter the URL,  
wait for it to load then you’ll see a blank app with some text in the middle.

![Original page 4](assets/3React_Native_Component_Anatomy/page-004.png)

<!-- Source page 5 -->

Step 6 will only work if your laptop/computer and smartphone is on the same  
network(Wifi,Wifi/Data,Data), if not(Wifi/Data) then follow these steps:  

1\. In your terminal in VSCode run “npm install @expo/ngrok@4.1.0 --save-dev”.  

2\. Then run “npx expo start --tunnel”.  

3\. You will see the QR Code and URL which you can input in your Expo Go app, wait for it to load then  
you’ll see a blank app with some text in the middle.

![Original page 5](assets/3React_Native_Component_Anatomy/page-005.png)

<!-- Source page 6 -->

OFFLINE USB TETHERING ALTERNATIVE

![Original page 6](assets/3React_Native_Component_Anatomy/page-006.png)

<!-- Source page 7 -->

1\) Download the standalone Android SDK Platform-Tools for Windows from the official Android Developer  
website, link is [https://developer.android.com/tools/releases/platform-tools](<https://developer.android.com/tools/releases/platform-tools>).  
- Scroll down then look for the option “Download SDK Platform-Tools for Windows” and click it.  
- A terms and condition modal will pop up, just scroll down then click the check box “I have read  
  and agree with the above terms and conditions”  
- Click the button labeled “Download Android SDK Platform-Tools for Windows” to start the  
  download  

2\) Once downloaded create a folder in your drive C and name it “Android”  
- Inside the downloaded zip file you will see a folder labeled “platform-tools”, you must extract that  
  folder to your newly created Android folder, once done the file path should look like this  
  “C:\\Android\\platform-tools”.

![Original page 7](assets/3React_Native_Component_Anatomy/page-007.png)

<!-- Source page 8 -->

3\) Press the Windows key, type “edit the system” and  
select the “Edit the system environment variables”  
4\) Click “Environment Variables” button at the  
bottom right and you’ll see User variables and  
System variables boxes  
5\) Under user variables click “New”  
- Input in Variable name “ANDROID\_HOME”  
- Input in Variable value “C:\\Android”  
- Click “Ok”  

6\) Under System variables find “Path” then select it  
then click “Edit” button  
- Click “New” then copy and paste this  
  “C:\\Android\\platform-tools”  

7\) Click “Ok” on all windows to save  
8\) Restart Visual Studio Code

![Original page 8](assets/3React_Native_Component_Anatomy/page-008.png)

<!-- Source page 9 -->

1\) On Your Android Phone  
- Developer Options: Go to Settings \> About  
  Phone \> Tap Build Number 7 times.  
- USB Debugging: Go to Settings \> System \>  
  Developer Options \> Turn on USB  
  Debugging.  
- USB Tethering: Go to Settings \> Network \&  
  Internet (or Connection \& Sharing) \> Hotspot  
  \& Tethering \> Turn on USB Tethering.  

2\) On Your Windows Laptop  
- Press windows key then type “allow an app”  
  then select “Allow an app through windows  
  firewall”  
- Make sure both Private and Public boxes are  
  chek for Node.js

![Original page 9](assets/3React_Native_Component_Anatomy/page-009.png)

<!-- Source page 10 -->

1\) Connect your phone to your laptop using your USB cable, then turn on USB Tethering in your phone's  
settings.  

2\) Open your project folder in VS Code, open the terminal, then input “npx expo start --lan”  

3\) Open Expo Go application, scan the QR code or input the URL from the terminal.  

Useful Diagnostic Commands

| Command | Purpose | Expected Result |
| --- | --- | --- |
| adb devices | Checks if your phone is<br>recognized by your PC | Displays your device ID followed<br>by device. |
| npx expo start --lan | Starts Expo server bound to your<br>USB tether network | Outputs a LAN URL<br>(exp://192.168.x.x:8081). |
| npx expo start --lan -c | Clears Metro bundler cache if<br>updates fail | Rebuilds JavaScript bundle from<br>scratch. |

![Original page 10](assets/3React_Native_Component_Anatomy/page-010.png)

<!-- Source page 11 -->

- App.js: The entry point of your application and the root  
  functional component  
- assets/: The directory for static visual resources like images, app  
  icons, and fonts.  
- package.json: The configuration file that tracks your project's  
  dependencies (like Expo and React Native versions).  
- node\_modules/: The folder where all downloaded packages  
  live (NEVER MANUALLY EDIT FILES INSIDE THIS FOLDER!!!).

![Original page 11](assets/3React_Native_Component_Anatomy/page-011.png)

<!-- Source page 12 -->

- The Imports (Lines 1-2): ES modules pulling in core UI  
  components (View, Text) and APIs (StyleSheet) from  
  the 'react-native' library.  
- The Component Function (Lines 4-11): A standard  
  JavaScript function exported by default so Expo  
  can render it. Can also be written as an ES6 Arrow  
  Function const App = () =\> \{).  
- The JSX Return (Lines 5-10): The declarative UI  
  layout. Emphasize the golden rule of JSX: it must  
  return exactly one parent element (in this case, the  
  wrapper \<View\>).  
- The StyleSheet (Lines 13-20): A JavaScript object  
  defining the layout using Flexbox and camelCase  
  properties.

![Original page 12](assets/3React_Native_Component_Anatomy/page-012.png)

<!-- Source page 13 -->

ROADMAP  
ADDITIONAL REFERENCES  
- [Introduction · React Native](<https://reactnative.dev/docs/getting-started>)  
- [Quick Start – React](<https://react.dev/learn>)  
- [MDN Web Docs](<https://developer.mozilla.org/en-US/?utm_source=chatgpt.com>)  
- [React Navigation](<https://reactnavigation.org/?utm_source=chatgpt.com>)  
- [Expo Documentation](<https://docs.expo.dev/?utm_source=chatgpt.com>)  
- [Flexbox Froggy - A game for learning CSS](<https://flexboxfroggy.com/?utm_source=chatgpt.com>)  
  [flexbox](<https://flexboxfroggy.com/?utm_source=chatgpt.com>)  
- [Flexbox Labs](<https://flexboxlabs.netlify.app/?fbclid=IwY2xjawULoN1wZG9mBWV4dG4DYWVtAjEwAGJyaWQRMElFTkJDbmg4WFd6T2h0TjBzcnRjBmFwcF9pZBAyMjIwMzkxNzg4MjAwODkyAAEeOrlx7qOikb8c0RJ2R2XCrB8wguBHf2iN0Tloa8lCkSlezfRVMbow4Q0KROk_aem_rFoHFgBGPXe4GDcuIjSN6g>)

![Original page 13](assets/3React_Native_Component_Anatomy/page-013.png)
