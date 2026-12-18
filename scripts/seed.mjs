import {createClient} from '@supabase/supabase-js';
const url=process.env.VITE_SUPABASE_URL,key=process.env.SUPABASE_SERVICE_ROLE_KEY,password=process.env.DEMO_PASSWORD;
if(!url||!key||!password||password.length<12)throw new Error('Set Supabase URL, service-role key and a DEMO_PASSWORD of at least 12 characters in .env.');
const db=createClient(url,key,{auth:{persistSession:false}});
const names=['Alex Morgan','Aarav Sharma','Priya Patel','Rohan Mehta','Ananya Singh','Vikram Rao','Ishita Shah','Arjun Nair','Sneha Reddy','Aditya Verma','Kavya Iyer','Rahul Gupta','Meera Joshi','Karan Malhotra','Diya Kapoor','Nikhil Das','Tara Bose','Dev Shah','Riya Sethi','Siddharth Jain','Aisha Khan'];
const {data:existing,error:listError}=await db.auth.admin.listUsers({perPage:1000});if(listError)throw listError;
const people=[];
for(const [i,name] of names.entries()){
 const email=i===0?'manager@crystal.example':`employee${i}@crystal.example`;
 let user=existing.users.find(u=>u.email===email);
 if(!user){const {data,error}=await db.auth.admin.createUser({email,password,email_confirm:true});if(error)throw error;user=data.user;}
 const profile={id:user.id,name,role:i===0?'manager':'employee',department:i===0?'People & culture':['Operations','Engineering','Customer success','Finance'][(i-1)%4]};
 const {error}=await db.from('profiles').upsert(profile);if(error)throw error;people.push(profile);console.log(`Ready: ${email}`);
}
const reviews=people.slice(1).flatMap((p,i)=>[1,2].map(offset=>{const d=new Date();d.setDate(1);d.setMonth(d.getMonth()-offset);return {employee_id:p.id,manager_id:people[0].id,month:`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-01`,quality:3+(i+offset)%3,attendance:4+i%2,teamwork:3+(i+1)%3,comment:'You kept the team moving with dependable work and clear updates. Next month, share your weekly priorities each Monday and flag delivery risks early.'};}));
const {error}=await db.from('reviews').upsert(reviews,{onConflict:'employee_id,month',ignoreDuplicates:true});if(error)throw error;
console.log('Provisioned 1 manager, 20 employees, and review history. Existing user passwords and reviews were preserved.');
