import { createStore, combineReducers } from 'redux';
import { engineReducer, pageReducer, modelReducer, clientReducer, stankReducer } from './intReducer.js';

const rootReducer = combineReducers({
    currentEngine: engineReducer,
    pageStatus: pageReducer,
    currentModel: modelReducer,
    currentClient: clientReducer,
    currentStank: stankReducer
});

const store = createStore(rootReducer);

export default store;