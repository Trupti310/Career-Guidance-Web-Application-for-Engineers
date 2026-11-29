async function loadRoadmap(department) 
{
    const res = await fetch(`/api/roadmap/${department}`);
    const data = await res.json();
    console.log(data);
}

async function loadCompanies() 
{

    const res = await fetch("/api/company");
    const data = await res.json();

    console.log(data);
}

async function loadAdvice() 

{
    const res = await fetch("/api/advice");
    const data = await res.json();
    console.log(data);
}
