import React, {useState} from 'react';
import './AddClient.css';
import StandartButton from '../../../standart_elements/button/standartButton';

const AddClient = () => {
    const [successMessage, setSuccessMessage] = useState('');
    const [errorMessage, setErrorMessage] = useState('');


    const create_client = async (event) => {
        event.preventDefault();

        const formData = new FormData(event.target);
        const clientData = Object.fromEntries(formData.entries());

        try {
            const response = await fetch('/create_client', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(clientData),
            });

            if (response.ok) {
                setSuccessMessage('Client create successfully');
                setErrorMessage('');
            } else {
                const errorData = await response.json();
                setErrorMessage(`Create error: ${errorData.detail || response.statusText}`);
                setSuccessMessage('');
            }
        } catch (error) {
            setErrorMessage(`Network error: ${error.message}`);
            setSuccessMessage('');
        }
    };

    return (
        <div className="add-engine-page">
            <h2 className="create-engine-header">Add client</h2>
            <div className="create-engine-container">
                {successMessage && <div className="success-message">{successMessage}</div>}
                {errorMessage && <div className="error-message">{errorMessage}</div>}
                <form className="engineForm" onSubmit={create_client}>
                    <div className="inputsContainer">
                        <h4>Client name</h4>
                        <input type="text" className="input adaptive_placeholder" name="name"
                               placeholder="Client name" required/>
                        <h4>Client description</h4>
                        <input type="text" className="input adaptive_placeholder" name="description"
                               placeholder="Client description" required/>
                        <h4>Client address</h4>
                        <input className="input adaptive_placeholder" name="address"
                               placeholder="Client address" required/>
                        <h4>Client port</h4>
                        <input className="input adaptive_placeholder" name="port" placeholder="Client port"
                               required/>

                    </div>
                    <StandartButton className="registerButton" type="submit"><span>Create client</span></StandartButton>
                </form>
            </div>
        </div>
    );
};

export default AddClient;