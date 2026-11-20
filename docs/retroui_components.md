# RetroUI Components

**Description:** This document lists all of the selected RetroUI component usage in React code snippets only needed in this project.

**React Library Link:** https://retroui.io/

---

## Accordion

A customizable, pixel-art styled accordion component for organizing content into collapsible sections. Supports both classic accordion mode (one section open at a time) and independent sections mode (multiple sections can be open simultaneously).

### Code Snippet

```jsx
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "pixel-retroui";

function App() {
  return (
    <Accordion>
      <AccordionItem value="item-1">
        <AccordionTrigger>Section 1</AccordionTrigger>
        <AccordionContent>Content for section 1</AccordionContent>
      </AccordionItem>
      <AccordionItem value="item-2">
        <AccordionTrigger>Section 2</AccordionTrigger>
        <AccordionContent>Content for section 2</AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
```

### Props

| Prop          | Type    | Default   | Description                                                                                                                                             |
| :------------ | :------ | :-------- | :------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `bg`          | string  | undefined | Background color of the accordion.                                                                                                                      |
| `textColor`   | string  | undefined | Text color of the accordion.                                                                                                                            |
| `borderColor` | string  | undefined | Border color of the accordion.                                                                                                                          |
| `shadowColor` | string  | undefined | Shadow color of the accordion.                                                                                                                          |
| `collapsible` | boolean | true      | If true (default), only one item can be open at a time (classic accordion). If false, multiple items can be open simultaneously (independent sections). |
| `className`   | string  | ''        | Additional CSS classes to apply to the accordion                                                                                                        |

---

## Button

A customizable, pixel-art styled button component.

### Code Snippet

```jsx
import { Button } from "pixel-retroui";

function App() {
  return <Button onClick={() => console.log("Clicked!")}>Click me!</Button>;
}
```

### Props

| Prop          | Type     | Default   | Description                                   |
| :------------ | :------- | :-------- | :-------------------------------------------- |
| `bg`          | string   | '#ffffff' | Background color of the button.               |
| `textColor`   | string   | '#000000' | Text color of the button.                     |
| `borderColor` | string   | '#000000' | Border color of the button.                   |
| `shadow`      | string   | '#000000' | Shadow color of the button.                   |
| `onClick`     | function | undefined | Function to call when the button is clicked   |
| `className`   | string   | ''        | Additional CSS classes to apply to the button |

---

## Card

A customizable, pixel-art styled card component for containing content.

### Code Snippet

```jsx
import { Card } from "pixel-retroui";

function App() {
  return (
    <Card className="p-4">
      <h2>Card Title</h2>
      <p>This is the card content.</p>
    </Card>
  );
}
```

### Props

| Prop          | Type   | Default   | Description                                 |
| :------------ | :----- | :-------- | :------------------------------------------ |
| `bg`          | string | '#ffffff' | Background color of the card.               |
| `textColor`   | string | '#000000' | Text color of the card content              |
| `borderColor` | string | '#000000' | Border color of the card.                   |
| `shadowColor` | string | '#000000' | Shadow color of the card.                   |
| `className`   | string | ''        | Additional CSS classes to apply to the card |

---

## Dropdown

A customizable, pixel-art styled dropdown menu component with support for triggers, content, items, and separators.

### Code Snippet

```jsx
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "pixel-retroui";

function App() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger>Open Menu</DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem>Profile</DropdownMenuItem>
        <DropdownMenuItem>Settings</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem>Logout</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
```

### Props

| Component           | Prop          | Type   | Default   | Description                                            |
| :------------------ | :------------ | :----- | :-------- | :----------------------------------------------------- |
| DropDownMenu        | `bg`          | string | '#ffffff' | Background color of the dropdown.                      |
|                     | `textColor`   | string | '#000000' | Text color of the dropdown                             |
|                     | `borderColor` | string | '#000000' | Border color of the dropdown.                          |
|                     | `shadowColor` | string | '#000000' | Shadow color of the dropdown.                          |
|                     | `className`   | string | ''        | Additional CSS classes to apply to the dropdown        |
| DropdownMenuTrigger | `bg`          | string | '#ffffff' | Background color of the trigger button.                |
|                     | `textColor`   | string | '#000000' | Text color of the trigger button.                      |
|                     | `shadow`      | string | '#000000' | Text color of the trigger button.                      |
|                     | `borderColor` | string | '#000000' | Text color of the trigger button.                      |
|                     | `className`   | string | ''        | Additional CSS classes to apply to the trigger button. |

---

## Input

A customizable, pixel-art styled input component with optional icon.

### Code Snippet

```jsx
import { Input } from "pixel-retroui";

function App() {
  return (
    <Input
      placeholder="Enter text..."
      onChange={(e) => console.log(e.target.value)}
    />
  );
}
```

### Props

| Prop          | Type     | Default   | Description                                   |
| :------------ | :------- | :-------- | :-------------------------------------------- |
| `bg`          | string   | '#ffffff' | Background color of the input.                |
| `textColor`   | string   | '#000000' | Text color of the input                       |
| `borderColor` | string   | '#000000' | Border color of the input.                    |
| `icon`        | string   | undefined | URL of the icon to display                    |
| `onChange`    | function | undefined | Function to call when the input value changes |
| `className`   | string   | ''        | Additional CSS classes to apply to the input  |

---

## Popup

A customizable, pixel-art styled popup component for displaying modal content.

### Code Snippet

```jsx
import React, { useState } from "react";
import { Button, Popup } from "pixel-retroui";

function App() {
  const [isPopupOpen, setIsPopupOpen] = useState(false);

  const openPopup = () => setIsPopupOpen(true);
  const closePopup = () => setIsPopupOpen(false);

  return (
    <div>
      <Button onClick={openPopup}>Open Popup</Button>

      <Popup isOpen={isPopupOpen} onClose={closePopup}>
        Your popup content here
      </Popup>
    </div>
  );
}
```

### Props

| Prop          | Type     | Default   | Description                                  |
| :------------ | :------- | :-------- | :------------------------------------------- |
| `isOpen`      | boolean  | false     | Controls whether the popup is visible.       |
| `onClose`     | function | -         | Function to call when closing the popup.     |
| `bg`          | string   | '#ffffff' | Background color of the popup content.       |
| `baseBg`      | string   | '#f0f0f0' | Background color of the popup container.     |
| `textColor`   | string   | '#000000' | Text color of the popup content.             |
| `borderColor` | string   | '#000000' | Border color of the popup.                   |
| `className`   | string   | ''        | Additional CSS classes to apply to the popup |

---

## ProgressBar

A customizable, pixel-art styled progress bar component.

### Code Snippet

```jsx
import { ProgressBar } from "pixel-retroui";

function App() {
  return (
    <ProgressBar
      size="md"
      color="pink"
      borderColor="black"
      className="w-full"
      progress={50}
    />
  );
}
```

### Props

| Prop          | Type              | Default | Description                                          |
| :------------ | :---------------- | :------ | :--------------------------------------------------- |
| `size`        | 'sm' /'md' / 'lg' | 'md'    | Size of the progress bar                             |
| `color`       | string            | 'pink'  | Color of the progress indicator.                     |
| `borderColor` | string            | 'black' | Border color of the progress bar.                    |
| `progress`    | number            | 0       | Progress value (0-100)                               |
| `className`   | string            | ''      | Additional CSS classes to apply to the progreess bar |

---

## TextArea

A customizable, pixel-art styled textarea component for multi-line text input.

### Code Snippet

```jsx
import { TextArea } from "pixel-retroui";

function App() {
  return (
    <TextArea
      placeholder="Enter your text here..."
      onChange={(e) => console.log(e.target.value)}
    />
  );
}
```

### Props

| Prop          | Type   | Default   | Description                                     |
| :------------ | :----- | :-------- | :---------------------------------------------- |
| `bg`          | string | '#ffffff' | Background color of the textarea.               |
| `textColor`   | string | '#000000' | Text color of the textarea                      |
| `borderColor` | string | '#000000' | Border color of the textarea.                   |
| `shadowColor` | string | '#000000' | Shadow color of the textarea.                   |
| `className`   | string | ''        | Additional CSS classes to apply to the textarea |

---
