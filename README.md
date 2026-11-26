# LifeDrawer – A Family Document Vault

**LifeDrawer** is a family document management application developed using React Native and TypeScript. It provides a centralised platform for families to organise important documents, track expiry dates, prepare situation-based document checklists and access essential information during emergencies.

Unlike traditional document storage applications, LifeDrawer focuses on making family documents easier to organise, monitor and manage through smart checklists, expiry reminders and emergency information.

---

## 📱 Application Screenshots

<table>
  <tr>
    <td align="center" width="33%">
      <img src="./screenshots/login.png" width="150" alt="Login"/>
      <br/><b>Login</b>
    </td>
    <td align="center" width="33%">
      <img src="./screenshots/home.png" width="150" alt="Home Dashboard"/>
      <br/><b>Home Dashboard</b>
    </td>
    <td align="center" width="33%">
      <img src="./screenshots/add-document.png" width="150" alt="Document Management"/>
      <br/><b>Document Management</b>
    </td>
  </tr>
  <tr>
    <td align="center">
      <img src="./screenshots/add-family-member.png" width="150" alt="Family Management"/>
      <br/><b>Family Management</b>
    </td>
    <td align="center">
      <img src="./screenshots/packs-overview.png" width="150" alt="Document Packs"/>
      <br/><b>Document Packs</b>
    </td>
    <td align="center">
      <img src="./screenshots/hospital-pack.png" width="150" alt="Hospital Admission Pack"/>
      <br/><b>Hospital Admission Pack</b>
    </td>
  </tr>
  <tr>
    <td align="center">
      <img src="./screenshots/new-pack.png" width="150" alt="Create New Pack"/>
      <br/><b>Create New Pack</b>
    </td>
    <td align="center">
      <img src="./screenshots/medicine-info.png" width="150" alt="Medicine Information"/>
      <br/><b>Medicine Information</b>
    </td>
    <td align="center">
      <img src="./screenshots/profile-emergency.png" width="150" alt="Profile and Emergency Card"/>
      <br/><b>Profile and Emergency Card</b>
    </td>
  </tr>
</table>

---

## ✨ Features

### 1. Family Document Management
- Add and manage multiple family members.
- Organise documents according to family members and document types.
- Store document details, notes and expiry dates.
- Attach PDF and image files for local access.
- Search and filter documents by category and title.
- View individual document details and expiry status.

### 2. Smart Document Packs
- Provides predefined checklists for situations such as hospital admissions, passport applications and bank account KYC.
- Automatically matches existing documents with checklist requirements.
- Identifies missing, available, expiring and expired documents.
- Allows users to manually select documents for individual checklist slots.
- Displays checklist completion progress.
- Allows users to share document checklist summaries.

### 3. Expiry Reminders
- Organises documents according to their expiry dates.
- Categorises documents into expired, soon, upcoming and later.
- Highlights documents that require attention.
- Provides an overview of documents needing renewal.

### 4. Emergency Card
- Provides a dedicated section for essential emergency information.
- Allows users to maintain important emergency details.
- Offers quick access to emergency contact information.

### 5. Medicine Information
- Allows users to search for medicines using generic and brand names.
- Converts selected Indian generic medicine names into their US equivalents.
- Retrieves medicine information through the openFDA API.

### 6. Family Dashboard
- Displays family members and their stored documents.
- Provides document search and category filters.
- Shows an overview of documents requiring attention.
- Provides navigation to Packs, Reminders and Profile sections.

---

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| React Native | Cross-platform mobile application development |
| TypeScript | Type safety and structured code |
| Firebase Authentication | User registration and login |
| Cloud Firestore | Cloud-based data storage |
| React Context API | Shared application state management |
| React Navigation | Navigation between application screens |
| React Native Paper | UI components and theming |
| React Native SVG | Custom icons and graphics |
| Jest | Unit testing |
| openFDA API | Medicine information retrieval |

---

## 🏗️ Application Architecture

LifeDrawer follows a four-layer architecture based on the principle of **Separation of Concerns**.

```text
       Screens and Components
        (Presentation Layer)
                 |
                 v
          VaultContext
             (Store)
                 |
                 v
           firebase.ts
            (Services)
                 |
                 v
         Logic and Config
          (Utility Layer)
```

### 1. Presentation Layer
Contains application screens and reusable UI components responsible for displaying information and handling user interactions.

**Location:** `src/screens/`, `src/components/`

### 2. Store Layer
Uses React Context API to provide shared application data to different screens through a centralised store.

**Location:** `src/store/VaultContext.tsx`

### 3. Service Layer
Handles Firebase authentication, Firestore listeners and database operations.

**Location:** `src/firebase.ts`

### 4. Logic and Configuration Layer
Contains reusable business logic, validation functions, date calculations, document matching and application configuration.

**Location:** `src/utils/`, `src/config/`

The logic layer is independent of React and Firebase, allowing its functions to be tested separately.

---

## 📂 Project Structure

```text
LifeDrawer/
│
├── __tests__/                  # Unit tests
│
├── android/                    # Native Android project
├── ios/                        # Native iOS project
│
├── src/
│   ├── components/             # Reusable UI components
│   ├── config/                 # Document types and pack templates
│   ├── navigation/             # Navigation configuration
│   ├── screens/                # Application screens
│   ├── store/                  # Shared application state
│   ├── ui/                     # UI utilities
│   ├── utils/                  # Business logic and helpers
│   │
│   ├── colors.ts               # Colour palette
│   ├── firebase.ts             # Firebase integration
│   ├── sampleData.ts           # Demonstration data
│   ├── theme.ts                # Application theme
│   └── types.ts                # TypeScript definitions
│
├── screenshots/                # Application screenshots
│
├── App.tsx                     # Root application component
├── app.json                    # Application configuration
├── index.js                    # Application entry point
├── babel.config.js              # Babel configuration
├── jest.config.js               # Jest configuration
├── metro.config.js              # Metro configuration
├── tsconfig.json                # TypeScript configuration
│
├── .gitignore                   # Git ignore rules
├── .eslintrc.js                 # ESLint configuration
├── .prettierrc.js               # Prettier configuration
├── .watchmanconfig              # Watchman configuration
│
├── Gemfile                      # Ruby dependencies
├── package.json                 # Project dependencies
├── package-lock.json            # Dependency lockfile
└── README.md                    # Project documentation
```

---

## 🚀 Getting Started

### Prerequisites

Make sure the following tools are installed:

- Node.js (LTS recommended)
- npm
- Git
- Android Studio (for Android development)
- Xcode (for iOS development on macOS)
- A Firebase account

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/LifeDrawer.git
```

### 2. Navigate to the Project

```bash
cd LifeDrawer
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Firebase

LifeDrawer uses Firebase Authentication and Cloud Firestore.

1. Create a project in the [Firebase Console](https://console.firebase.google.com/).
2. Enable Firebase Authentication.
3. Configure the authentication methods required by the application.
4. Create a Cloud Firestore database.
5. Configure Firebase according to the implementation in `src/firebase.ts`.
6. Provide your own platform-specific Firebase configuration files if required:
   - Android: `google-services.json`
   - iOS: `GoogleService-Info.plist`
7. Apply the required Firestore security rules.

**Important:** Firebase configuration files excluded from the repository must be obtained from your own Firebase project. Never commit service account credentials, private keys or other sensitive information.

### 5. Run the Application

Start the Metro development server:

```bash
npm start
```

Run on Android:

```bash
npm run android
```

Run on iOS:

```bash
npm run ios
```

The iOS build requires macOS and Xcode. The commands depend on the scripts configured in `package.json`.

---

## 🧪 Testing

LifeDrawer includes **68 unit tests** covering its core business logic.

The tests cover:

- Date calculations and expiry handling.
- Document validation.
- Pack evaluation and document matching.
- Reminder grouping and urgency calculations.

The business logic is tested independently of React and Firebase, making the tests fast and reliable.

Run the test suite using:

```bash
npm test
```

---

## 🔐 Security and Privacy

LifeDrawer uses Firebase Authentication and user-specific Firestore data paths.

- Each user's data is stored under `users/{uid}/`.
- Firestore security rules restrict access to the authenticated user's own data.
- Identity document numbers are limited to storing their last four digits.
- Attached document files are stored locally on the device rather than uploaded to Firestore.
- Database access is controlled through Firebase security rules.

**Note:** Firestore stores application data and metadata, while attached document files remain on the device. Uninstalling the application or losing device storage may make locally stored files unavailable.

---

## 📌 Current Limitations

- Attached document files are stored locally on the device.
- Search currently focuses on document titles and notes.
- Push notifications are not implemented yet.
- Pack checklists represent typical requirements and should be verified with the relevant organisation.
- Medicine information depends on the availability and coverage of the external openFDA API.

---

## 🔮 Future Enhancements

Potential improvements include:

- Secure cloud document backup and synchronisation.
- Push notifications for upcoming document expirations.
- Improved document search and filtering.
- OCR-based document scanning and information extraction.
- More customisable document packs.
- Additional emergency contact and information features.
- Enhanced offline access and document management.

---

## 🆚 How is LifeDrawer Different?

Traditional document storage applications primarily focus on storing and retrieving files.

LifeDrawer introduces a family-oriented document management system through:

- **Person-based organisation:** Documents are organised according to individual family members.
- **Situation-based checklists:** Document Packs help users prepare for important situations.
- **Expiry tracking:** Reminders highlight documents that need attention.
- **Emergency accessibility:** An Emergency Card provides a dedicated place for essential information.

The goal is not just to store important documents, but to make them easier to manage and access when they matter.

---

## 🤝 Contribution

Contributions, suggestions and improvements are welcome.

1. Fork the repository.
2. Create a new feature branch.
3. Make your changes.
4. Test your changes.
5. Submit a pull request.

---

## 📄 License

No open-source license has currently been specified for this project.

---

**LifeDrawer – Keep your family's important documents organised, accessible and ready when they matter.**