
import { useState, useEffect } from "react";
import { useLocation } from "react-router";
import SERVER from "../config";

export default function UserDashboard(){
    const server = import.meta.env.REACT_APP_SERVER;
     const location = useLocation();
     const { email, password } = location.state as { email: string; password: string }; 
     const [userInfo, setUserInfo] = useState(); 
     useEffect(() => {
        fetch(`${SERVER}/getaccinfo`, {
            method: 'POST',
            headers: {
                'Content-Type' : 'application/json'
            },
            body: JSON.stringify({email: email, password:password})
        }).then(res => res.json()).then(data => setUserInfo(data));

        
     }, [])

     console.log(userInfo)
    return(
        <div>
           <div>
                <h1>{userInfo.first_name} {userInfo.middle_name} {userInfo.last_name} </h1>
           </div>
        </div>
    )
}