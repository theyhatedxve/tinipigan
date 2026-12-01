<!-- Source page 1 -->

### LOCAL DATA PERSISTENCE  

Storing JSON Data, CRUD Operations, and AsyncStorage

![Original page 1](assets/1Local_Data_Persistence/page-001.png)

<!-- Source page 2 -->

styles.js  

Project  
Structure

![Original page 2](assets/1Local_Data_Persistence/page-002.png)

<!-- Source page 3 -->

INTRODUCTION TO DEVICE STORAGE

![Original page 3](assets/1Local_Data_Persistence/page-003.png)

<!-- Source page 4 -->

- State (useState) is temporary memory;  
    - it is completely erased the moment the app is closed.  
- Device storage saves data permanently to the phone's internal  
  storage, allowing the app to "remember" information between  
  sessions.  
- In React Native, the industry standard for lightweight device  
  storage is AsyncStorage.

![Original page 4](assets/1Local_Data_Persistence/page-004.png)

<!-- Source page 5 -->

SETTING UP ASYNCSTORAGE

![Original page 5](assets/1Local_Data_Persistence/page-005.png)

<!-- Source page 6 -->

- Since AsyncStorage is not built into the core of React Native  
  anymore, you must install it via the terminal.  
- Run this command in your Expo project:  
    - npx expo install @react-native-async-storage/async-storage

![Original page 6](assets/1Local_Data_Persistence/page-006.png)

<!-- Source page 7 -->

StateOnlyExample.js

![Original page 7](assets/1Local_Data_Persistence/page-007.png)

<!-- Source page 8 -->

StorageExampler.j  
s

![Original page 8](assets/1Local_Data_Persistence/page-008.png)

<!-- Source page 9 -->

THE GOLDEN RULE:  
STRINGIFYING \& PARSING

![Original page 9](assets/1Local_Data_Persistence/page-009.png)

<!-- Source page 10 -->

- AsyncStorage has one major limitation: It can only save strings  
  (text). It cannot save JavaScript Objects or Arrays directly.  
- Writing Data (Stringify): Before saving an array of data, you must  
  convert it into a text string using JSON.stringify(data).  
- Reading Data (Parse): When loading the string text back from  
  storage, you must convert it back into a usable JavaScript array  
  using JSON.parse(stringData).

![Original page 10](assets/1Local_Data_Persistence/page-010.png)

<!-- Source page 11 -->

WithoutJson.js

![Original page 11](assets/1Local_Data_Persistence/page-011.png)

<!-- Source page 12 -->

WithJson.js

![Original page 12](assets/1Local_Data_Persistence/page-012.png)

<!-- Source page 13 -->

CRUD OPERATIONS

![Original page 13](assets/1Local_Data_Persistence/page-013.png)

<!-- Source page 14 -->

- Create: Adding a new item to the array and saving the updated  
  array to storage.  
- Read: Fetching the saved string from storage on initial load and  
  parsing it into state.  
- Update: Finding a specific item in the array, modifying it, and  
  saving the updated array.  
- Delete: Filtering an item out of the array and saving the new,  
  smaller array.

![Original page 14](assets/1Local_Data_Persistence/page-014.png)

<!-- Source page 15 -->

CreateOperation.js

![Original page 15](assets/1Local_Data_Persistence/page-015.png)

<!-- Source page 16 -->

ReadOperation.j  
s

![Original page 16](assets/1Local_Data_Persistence/page-016.png)

<!-- Source page 17 -->

UpdateOperation.js

![Original page 17](assets/1Local_Data_Persistence/page-017.png)

<!-- Source page 18 -->

DeleteOperation.js

![Original page 18](assets/1Local_Data_Persistence/page-018.png)

<!-- Source page 19 -->

App.js

![Original page 19](assets/1Local_Data_Persistence/page-019.png)
