type APIStatus = {
    status:string;
    message:string;
}   

export async function getAPIStatus(): Promise<APIStatus>{
    //response will be valid only when this address runs correctly.
    const response = await fetch("http://localhost:3001/api/health");

    if (!response.ok)
    {
        throw new Error(`API request failed:${response.status}`);
    }
    else 
        return response.json();
}   