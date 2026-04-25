
import { createRoot } from 'react-dom/client'
import { styles } from './index.css';
// import { styles } from './assets/dummyStyle.js';
import App from './App.jsx'
import  {BrowserRouter} from 'react-router-dom'

createRoot(document.getElementById('root')).render(
<BrowserRouter>
    <App />
    </BrowserRouter>

);
