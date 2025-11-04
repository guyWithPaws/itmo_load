import React, {useState} from 'react';
import "./Tabs.css"
import StandartButton from "../button/standartButton";


const Tabes = ({myFolders}) => {
    const [newFolderValue, setNewFolderValue] = useState("")
    const [folders, setFolders] = useState(myFolders)


    const handleChangeFolders = (event, index, newValue) => {
        const newFoldersArray = [...folders];
        newFoldersArray[index] = newValue;
        if (newFoldersArray[index] === "") {
            newFoldersArray.splice(index, index)
        }
        setFolders(newFoldersArray);
    };

    const addNewFolder = (event) => {
        const newFoldersArray = [...folders];
        newFoldersArray.push(newFolderValue)
        setNewFolderValue("")
        setFolders(newFoldersArray);
    }


    return (
        <div className="Tabs">
            <div className="folders">
                <div className="folders-container">
                    {folders.map((url, index) => (
                        <input
                            key={index}
                            placeholder=""
                            className="input intput_elem"
                            type="text"
                            value={url}
                            onChange={(e) => handleChangeFolders(e, index, e.target.value)}
                        />
                    ))}
                </div>
                <div className="folders-control">
                    <input
                        placeholder="New folder"
                        value={newFolderValue}
                        className="input intput_elem"
                        type="text"
                        onChange={event => setNewFolderValue(event.target.value)}
                    />
                    <StandartButton onClick={(e) => addNewFolder(e)}>Add Folder</StandartButton>
                </div>
            </div>
            
        </div>);
};

export default Tabes;