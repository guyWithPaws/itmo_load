import {CURR_ENGINE, SET_PAGE, CURR_MODEL, CURR_CLIENT, CURR_STANK} from './intTypes.js';

const initialState = 0;

function engineReducer(state = initialState, action) {
    switch (action.type) {
        case CURR_ENGINE:
            return action.payload;
        default:
            return state;
    }
}

function pageReducer(state = initialState, action) {
    switch (action.type) {
        case SET_PAGE:
            return action.payload;
        default:
            return state;
    }
}

function modelReducer(state = initialState, action) {
    switch (action.type) {
        case CURR_MODEL:
            return action.payload;
        default:
            return state;
    }
}


function clientReducer(state = initialState, action) {
    switch (action.type) {
        case CURR_CLIENT:
            return action.payload;
        default:
            return state;
    }
}

function stankReducer(state = initialState, action) {
    switch (action.type) {
        case CURR_STANK:
            return action.payload;
        default:
            return state;
    }
}
export { engineReducer, pageReducer, modelReducer, clientReducer, stankReducer };