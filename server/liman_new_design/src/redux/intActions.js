import { CURR_ENGINE, CURR_MODEL, CURR_CLIENT, SET_PAGE, CURR_STANK } from './intTypes.js';

export function setCurrenEngine(value) {
    return {
        type: CURR_ENGINE,
        payload: value,
    };
}

export function setPage(value) {
    return {
        type: SET_PAGE,
        payload: value,
    };
}

export function setCurrentModel(value) {
    return {
        type: CURR_MODEL,
        payload: value,
    };
}

export function setCurrentClient(value) {
    return {
        type: CURR_CLIENT,
        payload: value,
    };
}

export function setCurrentStank(value) {
    return {
        type: CURR_STANK,
        payload: value,
    };
}