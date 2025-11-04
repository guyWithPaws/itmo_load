import './App.css';
import LeftNavBar from "./Components/LeftNavBar/LeftNavBar";
import {useState} from "react";
import WorkTreePart from "./Components/WorkTreePart/WorkTreePart";
import WorkScreen from "./Components/WorkScreen/WorkScreen";
import SamplesList from './Components/SamplesList/SamplesList';
import { Provider } from 'react-redux';
import store from './redux/store.js';
import Tabes from "./Components/standart_elements/Tabs/Tab";

function App() {
  const [currentPage, setCurrentPage] = useState()
  const [isNeedAddPage, setIsNeedAddPage] = useState(false)

  return (
      <div className="App">
        <Provider store={store}>
          <LeftNavBar setIsNeedAddPage={setIsNeedAddPage}/>
          {isNeedAddPage == 0 ? (<WorkTreePart/>) : (null)}
          {isNeedAddPage == 1 ? (<SamplesList/>) : (null)}
        </Provider>
      </div>
  );
}

export default App;
