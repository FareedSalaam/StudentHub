StudentHub



StudentHub is an open-source student support application designed to simplify academic organization by integrating Canvas assignments, deadline reminders, and educational resources into a single platform.



Features:



Canvas Integration: Connect your Canvas account to retrieve real courses and assignments.



Personalized Dashboard: View overdue and upcoming assignments.



Assignment Calendar: Organize deadlines in one place.



Automatic Notifications: Schedule local reminders 24 hours and 1 hour before assignment deadlines.



Student Resources: Access educational guidance tailored to grades 9–12.



Secure Authentication: Individual Canvas access tokens with native secure storage.



Cross-Platform Support: Built for iOS, Android, and web.



Technologies Used



React Native



Expo



Expo Router



TypeScript



Node.js



Express.js



Canvas REST API



Expo Notifications



Expo SecureStore



Installation



Prerequisites



Node.js



npm



Git



Expo Go for mobile testing



An authorized Canvas access token



Clone the Repository



git clone https://github.com/FareedSalaam/StudentHub.git

cd StudentHub



Mobile Application



cd StudentHub

npm install

npx expo start



Scan the QR code using Expo Go on your mobile device.



Web Application



From the repository root, start the backend:



cd server/server

npm install

node server.js



In a separate terminal, navigate to the frontend directory:



cd StudentHub

npm install

npx expo start --web



Connecting Canvas



Open your Canvas account settings.



Generate a personal access token if permitted by your institution.



Open StudentHub.



Enter your access token to connect your account.



Dont ever share or commit your personal access token.



Project Structure



StudentHub/

├── StudentHub/

│   ├── app/

│   ├── assets/

│   ├── lib/

│   ├── App.tsx

│   └── package.json

├── server/

│   └── server/

│       ├── server.js

│       └── package.json

├── .gitignore

├── LICENSE

└── README.md



Motivation:



StudentHub was created to address the difficulty students experience when navigating multiple Canvas courses, managing assignment deadlines, and finding relevant academic resources. The application was primarily made to combat procrastination and forgetfulness.



Rather than replacing Canvas, StudentHub builds upon its existing functionality to create a more accessible and centralized student experience.



Privacy and Security



Users authenticate using their own Canvas access tokens.



Mobile credentials are stored using Expo SecureStore.



Native Canvas requests use HTTPS.



Web sessions retain credentials in memory.



Notification content avoids displaying private assignment information on lock screens.



Current Limitations



Canvas integration currently targets Long Beach Unified School District.



Access depends on institutional Canvas API permissions.



Assignment reminders require notification permission.



Reminders synchronize when assignment information is refreshed, rather than continuously in the background.



Web usage requires a running backend.



Future Improvements



Support for additional Canvas institutions.



OAuth-based authentication.



Background assignment synchronization.



Persistent student resource checklists.



Additional academic planning tools.



License



This project is licensed under the MIT License.



Author



Fareed Salaam



Developed to make academic organization and educational resources more accessible to students.

