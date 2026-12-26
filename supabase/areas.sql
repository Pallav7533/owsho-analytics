-- Set every record to an Ahmedabad area. Safe to run more than once.
update sellers set city = (array['Satellite','Bopal','Vastrapur','Navrangpura','Maninagar','Naranpura','Chandkheda','Ghatlodia'])[1 + id % 8];
update customers set city = (array['Satellite','Bopal','Vastrapur','Navrangpura','Maninagar','Naranpura','Chandkheda','Ghatlodia'])[1 + id % 8];
update service_bookings set city = (array['Satellite','Bopal','Vastrapur','Navrangpura','Maninagar','Naranpura','Chandkheda','Ghatlodia'])[1 + id % 8];
select city as area, count(*) as sellers from sellers group by city order by city;
