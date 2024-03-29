import React, { useContext } from 'react';
import { Badge, Button } from 'react-bootstrap';
import Table from 'react-bootstrap/Table';
import { userdate } from '../Context/Context.tsx';

const ReservationTable = ({ playerAllData, costPricingValues, playerDatas }) => {
    console.log(playerDatas);
    const { pricingCost } = useContext(userdate);
    return (
        <>
            <p className="fs-5 fw-medium">Player's Facility and pricing details   <Badge bg="danger">{playerDatas.length+1}</Badge></p>
          
            <Table striped bordered hover variant="light" responsive>
                <thead>
                    <tr>
                        <th>Name</th>
                        <th>Facility</th>
                        <th>Pricing Rule</th>
                        <th>Per hour</th>
                    </tr>
                </thead>
                <tbody>
                    {playerAllData && (
                        <tr>
                            <td>{playerAllData.FirstName} {playerAllData.LastName}</td>
                            <td>{playerAllData.facility}</td>
                            <td>{playerAllData.pricingRule}</td>
                            <td className='fw-bold'>$ {pricingCost}</td>
                        </tr>
                    )}
                    {Array.isArray(playerDatas) && playerDatas.map((player, index) => {
                        return (
                            <tr key={index}>
                                <td>
                                    {player.FirstName} {player.LastName}
                                </td>
                                <td>{player.facility}</td>
                                <td>{player.pricingRule}</td>
                                <td className='fw-bold'>$ {player.cost}</td>
                            </tr>
                        );
                    })}
                    <tr>
                        <td colSpan={3}>Total pricing</td>
                        <td><Button variant='dark' className='p-1'>$ {costPricingValues}</Button></td>
                    </tr>
                </tbody>
            </Table>
        </>
    );
};

export default ReservationTable;
