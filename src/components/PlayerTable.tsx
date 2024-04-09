import React, { useContext } from "react";
import { Button, Table } from "react-bootstrap";
import { Icon } from "@iconify/react";

const PlayerTable = ({ handleShowPlayer, playerDatas, setPlayerDatas, setPlayerEditData, setEdit,array ,setArray}) => {
    console.log("playerDatas:", playerDatas);
    const handleDeletePlayer = (index: number, pricingRuleId: string) => {
        const updatedPlayerDatas = [...playerDatas];
        updatedPlayerDatas.splice(index, 1);
        setPlayerDatas(updatedPlayerDatas);

        // Remove the pricing rule id from the array
        setArray(prevArray => {
            const newArray = new Set(prevArray);
            newArray.delete(pricingRuleId);
            return newArray;
        });
    };

    const handleEditPlayer = (index: any) => {
        handleShowPlayer();
        setPlayerEditData(playerDatas);
        setEdit({ check: true, index: index }); 
    };
    

    return (
        <div>
            <Table striped bordered hover responsive variant="light">
                <thead>
                    <tr>
                        <th>S.No</th>
                        <th>First name</th>
                        <th>Last name</th>
                        <th>Facility name</th>
                        <th>Pricing rule name</th>
                        <th>Price</th>
                        <th>Action</th>
                    </tr>
                </thead>
                <tbody>
                    {Array.isArray(playerDatas ) && playerDatas.map((player, index) => {
                        return (
                            <tr key={index}>
                                <td>{index + 1}</td>
                                <td>{player.FirstName} </td>
                                <td>{player.LastName}</td>
                                <td>{player.facility}</td>
                                <td>{player.pricingRule}</td>
                                <td>{player.cost}</td>
                                <td>
                                    <div>
                                        <Button variant="warning" onClick={() => handleEditPlayer(index)}>
                                            <span><Icon icon="line-md:edit" /></span>
                                        </Button>
                                    </div>
                                    <div className="mt-2">
                                        <Button variant="danger" onClick={() => handleDeletePlayer(index)}>
                                            <span><Icon icon="mdi:bin" /></span>
                                        </Button>
                                    </div>
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </Table>
        </div>
    )
};

export default PlayerTable;
