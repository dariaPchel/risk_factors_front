import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './Risk_Factors_App.tsx'
import { Provider } from 'react-redux'
import { store } from './store/Risk_Factors_store.ts'
import 'bootstrap/dist/css/bootstrap.min.css'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <Provider store={store}>
      <App />
    </Provider>
  </React.StrictMode>,
)