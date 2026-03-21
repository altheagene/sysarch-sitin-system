
import { useState, useEffect } from "react";
import { useLocation } from "react-router";

export default function UserDashboard(){

     const location = useLocation();
     const { email, password } = location.state as { email: string; password: string }; 
     const [userInfo, setUserInfo] = useState(); 
     useEffect(() => {
        fetch('http://127.0.0.1:5000/getaccinfo', {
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