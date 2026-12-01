<!-- Source page 1 -->

UNIVERSAL OOP  
CONCEPTS  
Blueprints, Behaviors, and the JavaScript Shift

![Original page 1](assets/2Universal-OOP-Concepts/page-001.png)

<!-- Source page 2 -->

### Introduction  

  
While modern React Native relies heavily on "Functional Components," understanding  
OOP is still absolutely critical. Older React Native codebases use Class Components, and  
more importantly, almost everything you interact with in JavaScript—from API responses to UI  
styling—is treated as an object.  

Before we look at the code, let's refresh our memory on the core vocabulary and the  
four pillars that make OOP work.

![Original page 2](assets/2Universal-OOP-Concepts/page-002.png)

<!-- Source page 3 -->

### The Core Vocabulary of OOP  

  
To understand Object-Oriented Programming, you must understand its four primary building  
blocks:  
- Class: A blueprint or template. It does not hold actual data itself; rather, it defines what  
  data and behaviors an object will have when it is created. (e.g., A blueprint for a Student).  
- Object (Instance): A specific, physical manifestation of a Class. If the Class is the blueprint,  
  the Object is the actual house built from it. (e.g., Juan Dela Cruz, a specific Student).  
- Method: A function that lives inside a Class. It defines the behaviors or actions that an  
  object can perform. (e.g., A Student object might have an enroll() or introduce() method).  
- Constructor: A special, unique method that runs automatically the exact moment a new  
  Object is created. It is used to initialize the object's starting data.

![Original page 3](assets/2Universal-OOP-Concepts/page-003.png)

<!-- Source page 4 -->

JAVASCRIPT

![Original page 4](assets/2Universal-OOP-Concepts/page-004.png)

<!-- Source page 5 -->

### The Four Pillars of OOP  

  
Every object-oriented programming language relies on these four principles to keep code  
secure, reusable, and organized:  
- Encapsulation (Data Hiding)  
- Abstraction (Simplicity)  
- Inheritance (Reusability  
- Polymorphism (Many Forms)

![Original page 5](assets/2Universal-OOP-Concepts/page-005.png)

<!-- Source page 6 -->

### ENCAPSULATION ( DATA HIDING )  

  
Bundling data (variables) and the methods that operate on that data into a single unit  
(the Class), while restricting outside access to some of the internal components. We hide the  
internal mechanics and only expose what is necessary.

![Original page 6](assets/2Universal-OOP-Concepts/page-006.png)

<!-- Source page 7 -->

JAVASCRIPT

![Original page 7](assets/2Universal-OOP-Concepts/page-007.png)

<!-- Source page 8 -->

### Abstraction (Simplicity)  

  
Showing only the essential features of an object to the outside world while hiding the  
complex background details. Think of driving a car: you know how to use the steering wheel  
and pedals (the abstraction), but you don't need to know how the engine injects fuel to drive  
it.

![Original page 8](assets/2Universal-OOP-Concepts/page-008.png)

<!-- Source page 9 -->

JAVASCRIPT

![Original page 9](assets/2Universal-OOP-Concepts/page-009.png)

<!-- Source page 10 -->

### Inheritance (Reusability)  

  
Allowing a new Class (a Child) to inherit the properties and methods of an existing Class  
(a Parent). For example, a PartTimeStudent class can inherit everything from a general  
Student class, so you don't have to rewrite the basic logic.

![Original page 10](assets/2Universal-OOP-Concepts/page-010.png)

<!-- Source page 11 -->

JAVASCRIPT

![Original page 11](assets/2Universal-OOP-Concepts/page-011.png)

<!-- Source page 12 -->

### Polymorphism (Many Forms)  

  
The ability of different objects to respond to the exact same method call in their own  
unique way. For example, if both a Student class and a Teacher class have a login() method,  
calling login() will work on both, but they might execute entirely different security checks  
behind the scenes.

![Original page 12](assets/2Universal-OOP-Concepts/page-012.png)

<!-- Source page 13 -->

JAVASCRIPT

![Original page 13](assets/2Universal-OOP-Concepts/page-013.png)

<!-- Source page 14 -->

### The Blueprint: Classes, Constructors, and Methods  

  
To prove how similar these languages are, we are going to build a simple Student class.  

This class needs:  
- Properties (Data): name and program.  
- A Constructor: To initialize the data when a new student is created.  
- A Method (Behavior): An introduce() function that prints a greeting.

![Original page 14](assets/2Universal-OOP-Concepts/page-014.png)

<!-- Source page 15 -->

JAVA (Strict and Verbose)

![Original page 15](assets/2Universal-OOP-Concepts/page-015.png)

<!-- Source page 16 -->

JavaScript ES6 (Clean and C-like):

![Original page 16](assets/2Universal-OOP-Concepts/page-016.png)

<!-- Source page 17 -->

PHP (Uses \$ and -\> instead of .)

![Original page 17](assets/2Universal-OOP-Concepts/page-017.png)

<!-- Source page 18 -->

Python (Uses self explicitly and \_\_init\_\_)

![Original page 18](assets/2Universal-OOP-Concepts/page-018.png)

<!-- Source page 19 -->

### Instantiation: Bringing the Blueprint to Life  

Once we have a class, we need to create an instance of it (an Object). With the exception of  
Python, notice how everyone uses the new keyword.  

JAVA  

JAVASCRIPT  

PHP  

PYTHON

![Original page 19](assets/2Universal-OOP-Concepts/page-019.png)

<!-- Source page 20 -->

### The JavaScript Shift: Object Literals  

  
Here is the most important paradigm shift for mobile development. In Java, if you want  
an object, you must build a Class first. Java is strictly class-based.  

JavaScript is different. If you just need a simple object to hold some data, you don't need  
to write a full class blueprint. You can create an object "on the fly" using curly braces \{\}. This is  
called an Object Literal, and it is the backbone of JSON (JavaScript Object Notation).

![Original page 20](assets/2Universal-OOP-Concepts/page-020.png)

<!-- Source page 21 -->

JavaScript Object Literal Example

![Original page 21](assets/2Universal-OOP-Concepts/page-021.png)

<!-- Source page 22 -->

### Summary for React Native  

  
Why does this matter for Mobile Programming?  

In React Native, you will use Object Literals constantly. Every time you style a button,  
configure a navigation route, or pass data between screens, you will be wrapping that data  
in \{\} as a JavaScript Object.  

By understanding that classes and objects function the same way across all languages,  
you can stop worrying about the core logic and start focusing purely on the new syntax.

![Original page 22](assets/2Universal-OOP-Concepts/page-022.png)
