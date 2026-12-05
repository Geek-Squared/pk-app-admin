export const environment = {
  production: false,
  environmentName: 'QA', // For environment badge display
  fcmVapidKey: 'REPLACE_WITH_QA_FCM_VAPID_KEY',
  firebaseConfig: {
    apiKey: 'REPLACE_WITH_QA_API_KEY',
    authDomain: 'positive-konnections-qa.firebaseapp.com',
    databaseURL: 'https://positive-konnections-qa.firebaseio.com',
    projectId: 'positive-konnections-qa',
    storageBucket: 'positive-konnections-qa.appspot.com',
    messagingSenderId: 'REPLACE_WITH_QA_MESSAGING_SENDER_ID',
    appId: 'REPLACE_WITH_QA_APP_ID',
    measurementId: 'REPLACE_WITH_QA_MEASUREMENT_ID',
    serverKey: 'REPLACE_WITH_QA_SERVER_KEY',
  },
};
